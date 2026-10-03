const express = require("express");
const Deposit = require("../models/Deposit");
const Withdrawal = require("../models/Withdrawal");
const User = require("../models/User");
const Notification = require("../models/Notification");
const Setting = require("../models/Setting");

const router = express.Router();

async function getUserFromAuth(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return null;
  const token = authHeader.replace("Bearer ", "").trim();
  return await User.findOne({ token });
}

// Balance
router.get("/balance", async (req, res) => {
  try {
    const user = await getUserFromAuth(req);
    if (!user) return res.status(401).json({ success: false, message: "Unauthorized" });
    return res.json({ success: true, balance: user.balance });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Deposit Request (Recharge)
router.post("/deposit", async (req, res) => {
  try {
    const user = await getUserFromAuth(req);
    if (!user) return res.status(401).json({ success: false, message: "Unauthorized" });

    const { amount, utr, proof, method } = req.body;
    const depositAmt = parseInt(amount, 10);
    const cleanUtr = (utr || "").toString().trim();

    if (!depositAmt || depositAmt < 50) {
      return res.status(400).json({ success: false, message: "Minimum recharge amount is ₹50" });
    }

    if (!cleanUtr || cleanUtr.length < 6) {
      return res.status(400).json({ success: false, message: "Please enter a valid 12-digit UTR / Reference number" });
    }

    const existingUtr = await Deposit.findOne({ utr: cleanUtr, status: { $ne: "Rejected" } });
    if (existingUtr) {
      return res.status(400).json({ success: false, message: "This UTR number has already been submitted." });
    }

    const reqObj = await Deposit.create({
      id: "dep_" + Date.now() + "_" + Math.random().toString(36).substr(2, 4),
      mobile: user.mobile,
      amount: depositAmt,
      utr: cleanUtr,
      proof: proof || "",
      method: method || "UPI",
      status: "Pending",
      createdAt: new Date()
    });

    await Notification.create({
      id: "notif_dep_" + Date.now(),
      mobile: user.mobile,
      title: "Recharge Request Submitted",
      message: `Recharge request of ₹${depositAmt} with UTR ${cleanUtr} submitted. Funds will be added once Admin verifies.`,
      read: false
    });

    return res.json({
      success: true,
      message: `Recharge request of ₹${depositAmt} submitted! Funds will reflect after Admin approval.`,
      balance: user.balance,
      request: reqObj
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Withdrawal Request
router.post("/withdraw", async (req, res) => {
  try {
    const user = await getUserFromAuth(req);
    if (!user) return res.status(401).json({ success: false, message: "Unauthorized" });

    const { amount } = req.body;
    const withdrawAmt = parseInt(amount, 10);

    if (!withdrawAmt || withdrawAmt < 100) {
      return res.status(400).json({ success: false, message: "Minimum withdrawal is ₹100" });
    }

    if (user.balance < withdrawAmt) {
      return res.status(400).json({ success: false, message: "Insufficient wallet balance" });
    }

    // Check if user has bank or UPI details saved
    const bank = user.bankDetails || {};
    if (!bank.upiId && !bank.accountNumber) {
      return res.status(400).json({
        success: false,
        message: "Please add your Bank Account or UPI ID first before requesting a withdrawal."
      });
    }

    // Deduct and hold balance
    user.balance -= withdrawAmt;
    await user.save();

    const reqObj = await Withdrawal.create({
      id: "wth_" + Date.now() + "_" + Math.random().toString(36).substr(2, 4),
      mobile: user.mobile,
      amount: withdrawAmt,
      status: "Pending",
      bankDetails: bank,
      createdAt: new Date()
    });

    await Notification.create({
      id: "notif_wth_" + Date.now(),
      mobile: user.mobile,
      title: "Withdrawal Request Submitted",
      message: `Withdrawal request of ₹${withdrawAmt} submitted. Funds will be transferred to your account soon.`,
      read: false
    });

    return res.json({
      success: true,
      message: `Withdrawal request of ₹${withdrawAmt} submitted!`,
      balance: user.balance,
      request: reqObj
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Transaction History (Recharges & Withdrawals)
router.get("/requests", async (req, res) => {
  try {
    const user = await getUserFromAuth(req);
    if (!user) return res.status(401).json({ success: false, message: "Unauthorized" });

    const deps = await Deposit.find({ mobile: user.mobile });
    const wths = await Withdrawal.find({ mobile: user.mobile });

    const allReqs = [
      ...deps.map((d) => ({ ...d.toObject(), type: "deposit" })),
      ...wths.map((w) => ({ ...w.toObject(), type: "withdraw" }))
    ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return res.json({ success: true, requests: allReqs });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message, requests: [] });
  }
});

// Bank Details
router.get("/bank", async (req, res) => {
  try {
    const user = await getUserFromAuth(req);
    if (!user) return res.status(401).json({ success: false, message: "Unauthorized" });
    return res.json({ success: true, bankDetails: user.bankDetails || {} });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/bank/save", async (req, res) => {
  try {
    const user = await getUserFromAuth(req);
    if (!user) return res.status(401).json({ success: false, message: "Unauthorized" });

    const { upiId, bankName, accountHolder, accountNumber, ifscCode } = req.body;
    user.bankDetails = {
      upiId: upiId || "",
      bankName: bankName || "",
      accountHolder: accountHolder || "",
      accountNumber: accountNumber || "",
      ifscCode: ifscCode || ""
    };
    await user.save();

    return res.json({ success: true, message: "Bank details saved successfully", bankDetails: user.bankDetails });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Public payment info (UPI QR & Merchant ID)
router.get("/payment-info", async (req, res) => {
  try {
    const settings = (await Setting.findOne({ key: "main" })) || {};
    return res.json({
      success: true,
      merchantUpi: settings.merchantUpi || "nikhilgangwar@slc",
      merchantName: settings.merchantName || "Sara999",
      qrCodeUrl: settings.qrCodeUrl || "",
      minDeposit: settings.minDeposit || 50,
      minWithdraw: settings.minWithdraw || 100
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
