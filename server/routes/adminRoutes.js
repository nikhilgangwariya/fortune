const express = require("express");
const crypto = require("crypto");
const User = require("../models/User");
const Deposit = require("../models/Deposit");
const Withdrawal = require("../models/Withdrawal");
const Bet = require("../models/Bet");
const Market = require("../models/Market");
const Setting = require("../models/Setting");
const Notification = require("../models/Notification");
const { sumDigitsMod10 } = require("../config/markets");
const { settleBetsForMarket } = require("../services/settlementService");
const { syncLiveResults } = require("../services/scraperService");

const router = express.Router();

function generateToken(mobile) {
  return "adm_" + crypto.randomBytes(24).toString("hex") + "_" + mobile;
}

// Middleware: Require Admin
async function requireAdmin(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ success: false, message: "Admin authorization required" });

    const token = authHeader.replace("Bearer ", "").trim();
    const user = await User.findOne({ token, role: "admin" });
    if (!user) return res.status(403).json({ success: false, message: "Access denied. Admin role required." });

    req.admin = user;
    next();
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

// Admin Login
router.post("/login", async (req, res) => {
  try {
    const { mobile, password } = req.body;
    if (!mobile || !password) return res.status(400).json({ success: false, message: "Mobile and password required" });

    const cleanMobile = mobile.toString().trim();
    const cleanPassword = password.toString().trim();

    let admin = await User.findOne({ mobile: cleanMobile, role: "admin" });
    if (!admin && cleanMobile === "9672204837" && (cleanPassword === "rana0123" || cleanPassword === "admin123")) {
      admin = await User.create({
        name: "Master Admin",
        mobile: cleanMobile,
        password: cleanPassword,
        role: "admin",
        balance: 0,
        status: "active"
      });
    }

    if (!admin || admin.password !== cleanPassword) {
      return res.status(401).json({ success: false, message: "Invalid admin credentials" });
    }

    const token = generateToken(cleanMobile);
    admin.token = token;
    await admin.save();

    return res.json({
      success: true,
      token,
      user: {
        name: admin.name,
        mobile: admin.mobile,
        role: admin.role
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Dashboard Stats
router.get("/dashboard/stats", requireAdmin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: "user" });
    const pendingDeposits = await Deposit.countDocuments({ status: "Pending" });
    const pendingWithdrawals = await Withdrawal.countDocuments({ status: "Pending" });
    const totalBets = await Bet.countDocuments();
    const activeMarkets = await Market.countDocuments({ enabled: true });

    return res.json({
      success: true,
      stats: {
        totalUsers,
        pendingDeposits,
        pendingWithdrawals,
        totalBets,
        activeMarkets
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Users List
router.get("/users", requireAdmin, async (req, res) => {
  try {
    const users = await User.find({ role: "user" }).sort({ createdAt: -1 });
    return res.json({ success: true, users });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Adjust User Balance
router.post("/users/:mobile/balance", requireAdmin, async (req, res) => {
  try {
    const { action, amount, reason } = req.body;
    const amt = Number(amount);
    if (!amt || amt <= 0) return res.status(400).json({ success: false, message: "Valid positive amount required" });

    const user = await User.findOne({ mobile: req.params.mobile });
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    if (action === "deduct" && user.balance < amt) {
      return res.status(400).json({ success: false, message: `Insufficient balance (Current: ₹${user.balance})` });
    }

    if (action === "add") {
      user.balance += amt;
    } else {
      user.balance -= amt;
    }
    await user.save();

    await Notification.create({
      id: "notif_bal_" + Date.now(),
      mobile: user.mobile,
      title: action === "add" ? "💰 Wallet Credited by Admin" : "⚠️ Wallet Deducted by Admin",
      message: `₹${amt} was ${action === "add" ? "added to" : "deducted from"} your balance. Reason: ${reason || "Admin Adjustment"}. New Balance: ₹${user.balance}`,
      read: false
    });

    return res.json({
      success: true,
      message: `₹${amt} successfully ${action === "add" ? "added" : "deducted"}. New balance: ₹${user.balance}`,
      user
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Reset User Password & Toggle Status
router.post("/users/:mobile/reset-password", requireAdmin, async (req, res) => {
  try {
    const { newPassword } = req.body;
    if (!newPassword) return res.status(400).json({ success: false, message: "New password required" });

    const user = await User.findOne({ mobile: req.params.mobile });
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    user.password = newPassword.trim();
    await user.save();

    return res.json({ success: true, message: `Password for user ${user.mobile} updated successfully` });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/users/:mobile/toggle-status", requireAdmin, async (req, res) => {
  try {
    const user = await User.findOne({ mobile: req.params.mobile });
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    user.status = user.status === "blocked" ? "active" : "blocked";
    await user.save();

    return res.json({ success: true, message: `User status changed to ${user.status}`, user });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Transactions Management
router.get("/transactions", requireAdmin, async (req, res) => {
  try {
    const { type, status } = req.query;
    let all = [];

    if (type === "deposit") {
      const deps = await Deposit.find(status && status !== "all" ? { status: new RegExp(`^${status}$`, "i") } : {}).sort({ createdAt: -1 });
      all = deps.map((d) => ({ ...d.toObject(), type: "deposit" }));
    } else if (type === "withdraw") {
      const wths = await Withdrawal.find(status && status !== "all" ? { status: new RegExp(`^${status}$`, "i") } : {}).sort({ createdAt: -1 });
      all = wths.map((w) => ({ ...w.toObject(), type: "withdraw" }));
    } else {
      const deps = await Deposit.find(status && status !== "all" ? { status: new RegExp(`^${status}$`, "i") } : {});
      const wths = await Withdrawal.find(status && status !== "all" ? { status: new RegExp(`^${status}$`, "i") } : {});
      all = [...deps.map((d) => ({ ...d.toObject(), type: "deposit" })), ...wths.map((w) => ({ ...w.toObject(), type: "withdraw" }))].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );
    }

    return res.json({ success: true, requests: all });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message, requests: [] });
  }
});

router.post("/transactions/:id/process", requireAdmin, async (req, res) => {
  try {
    const { action, adminNote } = req.body; // 'approve' | 'reject'
    const id = req.params.id;

    const dep = await Deposit.findOne({ id });
    if (dep) {
      if (dep.status !== "Pending") return res.status(400).json({ success: false, message: `Deposit is already ${dep.status}` });
      dep.status = action === "approve" ? "Approved" : "Rejected";
      dep.adminNote = adminNote || "";
      dep.processedAt = new Date();
      await dep.save();

      if (action === "approve") {
        const user = await User.findOne({ mobile: dep.mobile });
        if (user) {
          user.balance += Number(dep.amount);
          await user.save();
        }
      }

      await Notification.create({
        id: "notif_dep_proc_" + Date.now(),
        mobile: dep.mobile,
        title: action === "approve" ? "✅ Recharge Approved" : "❌ Recharge Rejected",
        message: action === "approve" ? `₹${dep.amount} has been credited to your wallet.` : `Recharge of ₹${dep.amount} was rejected. Reason: ${adminNote || "Invalid UTR"}`,
        read: false
      });

      return res.json({ success: true, message: `Deposit ${action}d successfully` });
    }

    const wth = await Withdrawal.findOne({ id });
    if (wth) {
      if (wth.status !== "Pending") return res.status(400).json({ success: false, message: `Withdrawal is already ${wth.status}` });
      wth.status = action === "approve" ? "Approved" : "Rejected";
      wth.adminNote = adminNote || "";
      wth.processedAt = new Date();
      await wth.save();

      if (action === "reject") {
        const user = await User.findOne({ mobile: wth.mobile });
        if (user) {
          user.balance += Number(wth.amount);
          await user.save();
        }
      }

      await Notification.create({
        id: "notif_wth_proc_" + Date.now(),
        mobile: wth.mobile,
        title: action === "approve" ? "✅ Withdrawal Approved" : "❌ Withdrawal Rejected",
        message: action === "approve" ? `₹${wth.amount} withdrawal has been processed.` : `Withdrawal of ₹${wth.amount} was rejected and refunded to your wallet. Reason: ${adminNote || "Incorrect Bank Details"}`,
        read: false
      });

      return res.json({ success: true, message: `Withdrawal ${action}d successfully` });
    }

    return res.status(404).json({ success: false, message: "Transaction not found" });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Bets Management & Exploit Voiding
router.get("/bets", requireAdmin, async (req, res) => {
  try {
    const { status, gameName, mobile } = req.query;
    const filter = {};
    if (status && status !== "all") filter.status = new RegExp(`^${status}$`, "i");
    if (gameName && gameName !== "all") filter.gameName = new RegExp(`^${gameName.trim()}$`, "i");
    if (mobile) filter.mobile = mobile.trim();

    const bets = await Bet.find(filter).sort({ createdAt: -1 }).limit(200);
    return res.json({ success: true, bets });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/bets/:id/void", requireAdmin, async (req, res) => {
  try {
    const { reason } = req.body;
    const bet = await Bet.findOne({ id: req.params.id });
    if (!bet) return res.status(404).json({ success: false, message: "Bet not found" });

    if (bet.status === "Void") return res.status(400).json({ success: false, message: "Bet is already voided" });

    if (bet.status === "Won" && bet.winAmount > 0) {
      const user = await User.findOne({ mobile: bet.mobile });
      if (user) {
        user.balance = Math.max(0, (user.balance || 0) - bet.winAmount);
        await user.save();
      }
    }

    bet.status = "Void";
    bet.adminNote = reason || "Post-result exploit voided by Admin";
    await bet.save();

    return res.json({ success: true, message: `Bet ${bet.id} voided and win amount reverted`, bet });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Markets Management
router.get("/markets", requireAdmin, async (req, res) => {
  try {
    const markets = await Market.find({}).sort({ openTime: 1 });
    return res.json({ success: true, markets });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/markets/save", requireAdmin, async (req, res) => {
  try {
    const { gameName, openTime, closeTime, enabled, openPana, closedDigit, closePana, declared } = req.body;
    if (!gameName) return res.status(400).json({ success: false, message: "Game name required" });

    const cleanName = gameName.trim().toUpperCase();
    const updateData = {
      gameName: cleanName,
      openTime: openTime || "10:00 AM",
      closeTime: closeTime || "11:00 AM",
      enabled: enabled !== undefined ? !!enabled : true,
      updatedAt: new Date()
    };

    if (openPana !== undefined) updateData.openPana = openPana;
    if (closedDigit !== undefined) updateData.closedDigit = closedDigit;
    if (closePana !== undefined) updateData.closePana = closePana;
    if (declared !== undefined) updateData.declared = !!declared;

    const market = await Market.findOneAndUpdate({ gameName: cleanName }, updateData, { upsert: true, new: true });
    return res.json({ success: true, message: "Market updated successfully", market });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Declare Result & Automated Settlement
router.post("/markets/declare-result", requireAdmin, async (req, res) => {
  try {
    const { gameName, openPana, closedDigit, closePana, jodi, declared } = req.body;
    if (!gameName) return res.status(400).json({ success: false, message: "Game name required" });

    const cleanName = gameName.trim();
    const market = await Market.findOne({ gameName: new RegExp(`^${cleanName}$`, "i") });
    if (!market) return res.status(404).json({ success: false, message: "Market not found" });

    if (openPana !== undefined) market.openPana = String(openPana).trim();
    if (closePana !== undefined) market.closePana = String(closePana).trim();
    if (closedDigit !== undefined || jodi !== undefined) {
      market.closedDigit = String(closedDigit !== undefined ? closedDigit : jodi).trim();
    }

    if ((!market.closedDigit || market.closedDigit.includes("*")) && market.openPana && market.openPana.length === 3 && !market.openPana.includes("*") && market.closePana && market.closePana.length === 3 && !market.closePana.includes("*")) {
      const openD = sumDigitsMod10(market.openPana);
      const closeD = sumDigitsMod10(market.closePana);
      if (openD !== null && closeD !== null) {
        market.closedDigit = `${openD}${closeD}`;
      }
    }

    if (declared !== undefined) {
      market.declared = !!declared;
    } else if (market.openPana && !market.openPana.includes("*") && market.closePana && !market.closePana.includes("*") && market.closedDigit && !market.closedDigit.includes("*")) {
      market.declared = true;
    }

    if (market.declared) {
      market.status = "Closed";
    }
    market.lastDeclaredAt = new Date();
    market.updatedAt = new Date();
    await market.save();

    // Trigger instant settlement
    const settlementResult = await settleBetsForMarket(market);

    return res.json({
      success: true,
      message: `Result declared for ${market.gameName}. Settled: ${settlementResult.settledCount}, Winners: ${settlementResult.wonCount}`,
      market,
      settlement: settlementResult
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Settings Management
router.get("/settings", requireAdmin, async (req, res) => {
  try {
    let settings = await Setting.findOne({ key: "main" });
    if (!settings) settings = await Setting.create({ key: "main" });
    return res.json({ success: true, settings });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/settings/save", requireAdmin, async (req, res) => {
  try {
    const updateData = req.body;
    updateData.updatedAt = new Date();

    const settings = await Setting.findOneAndUpdate({ key: "main" }, updateData, { upsert: true, new: true });
    return res.json({ success: true, message: "Settings saved successfully", settings });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Broadcast Notification
router.post("/notifications/broadcast", requireAdmin, async (req, res) => {
  try {
    const { title, message } = req.body;
    if (!title || !message) return res.status(400).json({ success: false, message: "Title and message required" });

    const notif = await Notification.create({
      id: "notif_bc_" + Date.now(),
      mobile: "ALL",
      title: title.trim(),
      message: message.trim(),
      read: false
    });

    return res.json({ success: true, message: "Broadcast sent to all users", notification: notif });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
