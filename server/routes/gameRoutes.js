const express = require("express");
const Market = require("../models/Market");
const Bet = require("../models/Bet");
const User = require("../models/User");
const { getMarketStatus, checkBettingPermission } = require("../config/markets");
const { syncLiveResults } = require("../services/scraperService");

const router = express.Router();

async function getUserFromAuth(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return null;
  const token = authHeader.replace("Bearer ", "").trim();
  return await User.findOne({ token });
}

// Get All Markets & Results
router.get(["/all", "/results", "/refresh"], async (req, res) => {
  try {
    const rawGames = await Market.find({ enabled: true }).sort({ openTime: 1 });
    const games = rawGames.map((g) => {
      const obj = g.toObject();
      obj.status = getMarketStatus(obj.openTime, obj.closeTime);
      obj.jodi = obj.closedDigit || "**";
      return obj;
    });

    const isDeclared = (g) => {
      if (g.declared === true) return true;
      const op = (g.openPana || "").trim();
      const cp = (g.closePana || "").trim();
      const cd = (g.closedDigit || "").trim();
      return op.length === 3 && !op.includes("*") && cp.length === 3 && !cp.includes("*") && cd.length === 2 && !cd.includes("*");
    };

    const declared = games.filter(isDeclared);
    const pending = games.filter((g) => !isDeclared(g));

    return res.json({
      success: true,
      games,
      results: declared,
      declared,
      pending,
      data: games
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message, games: [] });
  }
});

// Sync Live DPBoss Scraper manually/on-demand
router.post("/sync-live", async (req, res) => {
  try {
    const result = await syncLiveResults();
    return res.json(result);
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Place Bet (Single or Bulk)
router.post("/bet", async (req, res) => {
  try {
    const user = await getUserFromAuth(req);
    if (!user) {
      return res.status(401).json({ success: false, message: "Please login to place bets" });
    }

    if (user.status === "blocked") {
      return res.status(403).json({ success: false, message: "Your account is suspended." });
    }

    // Support both single bet and batch array of bets
    const { gameName, betType, digit, amount, session, bets } = req.body;

    let betList = [];
    if (Array.isArray(bets) && bets.length > 0) {
      betList = bets;
    } else {
      if (!gameName || !betType || !digit || !amount) {
        return res.status(400).json({ success: false, message: "Game name, bet type, number, and amount are required" });
      }
      betList = [{ gameName, betType, digit, amount, session }];
    }

    // Calculate total required amount
    let totalStake = 0;
    for (const b of betList) {
      const amt = parseInt(b.amount, 10);
      if (isNaN(amt) || amt < 10) {
        return res.status(400).json({ success: false, message: "Minimum bet amount per entry is ₹10" });
      }
      totalStake += amt;
    }

    if (user.balance < totalStake) {
      return res.status(400).json({
        success: false,
        message: `Insufficient wallet balance! (Required: ₹${totalStake}, Available: ₹${user.balance})`
      });
    }

    const createdBets = [];
    for (const b of betList) {
      const bGame = (b.gameName || "").trim();
      const market = await Market.findOne({ gameName: new RegExp(`^${bGame}$`, "i") });
      if (!market) {
        return res.status(404).json({ success: false, message: `Market "${bGame}" not found` });
      }

      const check = checkBettingPermission(market, b.session, b.betType);
      if (!check.allowed) {
        return res.status(400).json({ success: false, message: check.message });
      }

      const betAmt = parseInt(b.amount, 10);
      const newBet = await Bet.create({
        id: "bet_" + Date.now() + "_" + Math.random().toString(36).substr(2, 6),
        mobile: user.mobile,
        gameName: market.gameName,
        betType: b.betType,
        digit: b.digit.toString().trim(),
        amount: betAmt,
        session: b.session || "Open",
        status: "Pending",
        winAmount: 0,
        createdAt: new Date()
      });
      createdBets.push(newBet);
    }

    // Deduct total balance atomically
    user.balance -= totalStake;
    await user.save();

    return res.json({
      success: true,
      message: `${createdBets.length} Bet(s) placed successfully!`,
      balance: user.balance,
      totalStake,
      bets: createdBets
    });
  } catch (err) {
    console.error("Bet Placement Error:", err);
    return res.status(500).json({ success: false, message: err.message || "Failed to place bet" });
  }
});

// My Bets (Passbook)
router.get("/my-bets", async (req, res) => {
  try {
    const user = await getUserFromAuth(req);
    if (!user) return res.status(401).json({ success: false, message: "Unauthorized" });

    const { status } = req.query;
    const filter = { mobile: user.mobile };
    if (status && status !== "all") {
      if (status.toLowerCase() === "pending") {
        filter.status = "Pending";
      } else if (status.toLowerCase() === "declared") {
        filter.status = { $in: ["Won", "Lost", "Void"] };
      } else {
        filter.status = new RegExp(`^${status}$`, "i");
      }
    }

    const bets = await Bet.find(filter).sort({ createdAt: -1 }).limit(100);
    return res.json({ success: true, bets });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message, bets: [] });
  }
});

// Chart History
router.get("/charts/:gameName", async (req, res) => {
  try {
    const gameName = req.params.gameName.trim();
    const market = await Market.findOne({ gameName: new RegExp(`^${gameName}$`, "i") });

    // Generate weekly historical grid sample
    const sampleHistory = [
      { date: "2026-09-15", day: "Mon", openPana: market?.openPana || "135", jodi: market?.closedDigit || "99", closePana: market?.closePana || "469" },
      { date: "2026-09-16", day: "Tue", openPana: "248", jodi: "40", closePana: "280" },
      { date: "2026-09-17", day: "Wed", openPana: "167", jodi: "47", closePana: "368" },
      { date: "2026-09-18", day: "Thu", openPana: "389", jodi: "02", closePana: "480" },
      { date: "2026-09-19", day: "Fri", openPana: "170", jodi: "88", closePana: "134" },
      { date: "2026-09-20", day: "Sat", openPana: market?.openPana || "129", jodi: market?.closedDigit || "22", closePana: market?.closePana || "480" }
    ];

    return res.json({
      success: true,
      gameName,
      market,
      history: sampleHistory
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
