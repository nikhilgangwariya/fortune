const express = require("express");
const crypto = require("crypto");
const User = require("../models/User");
const Otp = require("../models/Otp");
const Setting = require("../models/Setting");
const Notification = require("../models/Notification");

const router = express.Router();

function generateToken(mobile) {
  return "tk_" + crypto.randomBytes(24).toString("hex") + "_" + mobile;
}

// Register
router.post("/register", async (req, res) => {
  try {
    const { name, mobile, password, referralCode } = req.body;
    if (!name || !mobile || !password) {
      return res.status(400).json({ success: false, message: "Name, mobile, and password are required" });
    }

    const cleanMobile = mobile.toString().trim();
    if (!/^\d{10}$/.test(cleanMobile)) {
      return res.status(400).json({ success: false, message: "Please enter a valid 10-digit mobile number" });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
    }

    const existing = await User.findOne({ mobile: cleanMobile });
    if (existing) {
      return res.status(400).json({ success: false, message: "Mobile number is already registered. Please login." });
    }

    const settings = (await Setting.findOne({ key: "main" })) || {};
    const welcomeBonus = Number(settings.welcomeBonus !== undefined ? settings.welcomeBonus : 30);
    const referralBonus = Number(settings.referralBonus !== undefined ? settings.referralBonus : 50);

    const token = generateToken(cleanMobile);
    const user = new User({
      name: name.trim(),
      mobile: cleanMobile,
      password: password.trim(),
      role: "user",
      balance: welcomeBonus,
      token,
      referralCode: cleanMobile,
      referredBy: referralCode ? referralCode.trim() : "",
      status: "active"
    });

    await user.save();

    // Reward referrer if valid
    if (referralCode) {
      const referrer = await User.findOne({ referralCode: referralCode.trim() });
      if (referrer && referrer.mobile !== cleanMobile) {
        referrer.balance += referralBonus;
        await referrer.save();

        await Notification.create({
          id: "notif_ref_" + Date.now(),
          mobile: referrer.mobile,
          title: "🎁 Referral Bonus Earned!",
          message: `You earned ₹${referralBonus} because ${name} joined using your referral code!`,
          read: false
        });
      }
    }

    await Notification.create({
      id: "notif_wel_" + Date.now(),
      mobile: user.mobile,
      title: "🎉 Welcome to SARA999!",
      message: `Welcome ${user.name}! ₹${welcomeBonus} bonus has been credited to your wallet. Enjoy playing!`,
      read: false
    });

    return res.json({
      success: true,
      message: "Registered successfully! Welcome bonus credited.",
      token,
      welcomeBonus,
      user: {
        name: user.name,
        mobile: user.mobile,
        role: user.role,
        balance: user.balance
      }
    });
  } catch (err) {
    console.error("Register Error:", err);
    return res.status(500).json({ success: false, message: err.message || "Registration failed" });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { mobile, password } = req.body;
    if (!mobile || !password) {
      return res.status(400).json({ success: false, message: "Mobile and password are required" });
    }

    const cleanMobile = mobile.toString().trim();
    const cleanPassword = password.toString().trim();

    const user = await User.findOne({ mobile: cleanMobile });
    if (!user || user.password !== cleanPassword) {
      return res.status(401).json({ success: false, message: "Invalid mobile number or password" });
    }

    if (user.status === "blocked") {
      return res.status(403).json({ success: false, message: "Your account is suspended. Please contact support." });
    }

    const token = generateToken(cleanMobile);
    user.token = token;
    await user.save();

    return res.json({
      success: true,
      message: "Logged in successfully",
      token,
      user: {
        name: user.name,
        mobile: user.mobile,
        role: user.role,
        balance: user.balance,
        bankDetails: user.bankDetails || {}
      }
    });
  } catch (err) {
    console.error("Login Error:", err);
    return res.status(500).json({ success: false, message: err.message || "Login failed" });
  }
});

// Me
router.get("/me", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ success: false, message: "Unauthorized" });

    const token = authHeader.replace("Bearer ", "").trim();
    const user = await User.findOne({ token });
    if (!user) return res.status(401).json({ success: false, message: "Invalid or expired token" });

    return res.json({
      success: true,
      user: {
        name: user.name,
        mobile: user.mobile,
        role: user.role,
        balance: user.balance,
        bankDetails: user.bankDetails || {}
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Change Password
router.post("/change-password", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ success: false, message: "Unauthorized" });

    const token = authHeader.replace("Bearer ", "").trim();
    const user = await User.findOne({ token });
    if (!user) return res.status(401).json({ success: false, message: "Unauthorized" });

    const { oldPassword, newPassword } = req.body;
    if (user.password !== oldPassword) {
      return res.status(400).json({ success: false, message: "Current password does not match" });
    }
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ success: false, message: "New password must be at least 6 characters" });
    }

    user.password = newPassword.trim();
    await user.save();
    return res.json({ success: true, message: "Password updated successfully" });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Send OTP for Forgot Password
router.post("/send-otp", async (req, res) => {
  try {
    const { mobile } = req.body;
    if (!mobile || !/^\d{10}$/.test(mobile.trim())) {
      return res.status(400).json({ success: false, message: "Valid 10-digit mobile number required" });
    }

    const cleanMobile = mobile.trim();
    const user = await User.findOne({ mobile: cleanMobile });
    if (!user) {
      return res.status(404).json({ success: false, message: "Mobile number is not registered" });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await Otp.findOneAndUpdate(
      { mobile: cleanMobile },
      { otp, expiresAt, createdAt: new Date() },
      { upsert: true, new: true }
    );

    console.log(`\n========================================`);
    console.log(`🔑 [SECURE OTP DISPATCH] Mobile: ${cleanMobile} | OTP: ${otp}`);
    console.log(`========================================\n`);

    return res.json({
      success: true,
      message: `Verification OTP sent securely to +91 ${cleanMobile}`
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Verify OTP
router.post("/verify-otp", async (req, res) => {
  try {
    const { mobile, otp } = req.body;
    if (!mobile || !otp) return res.status(400).json({ success: false, message: "Mobile and OTP required" });

    const record = await Otp.findOne({ mobile: mobile.trim() });
    if (!record || record.otp !== otp.toString().trim() || new Date() > new Date(record.expiresAt)) {
      return res.status(400).json({ success: false, message: "Invalid or expired OTP" });
    }

    return res.json({ success: true, message: "OTP verified successfully" });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Forgot Password Reset
router.post("/forgot-password", async (req, res) => {
  try {
    const { mobile, otp, newPassword } = req.body;
    if (!mobile || !otp || !newPassword) {
      return res.status(400).json({ success: false, message: "Mobile, OTP, and new password required" });
    }

    const cleanMobile = mobile.trim();
    const cleanOtp = otp.toString().trim();

    const user = await User.findOne({ mobile: cleanMobile });
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const record = await Otp.findOne({ mobile: cleanMobile });
    if (!record || record.otp !== cleanOtp || new Date() > new Date(record.expiresAt)) {
      return res.status(400).json({ success: false, message: "Invalid or expired OTP" });
    }

    user.password = newPassword.trim();
    await user.save();
    await Otp.deleteOne({ mobile: cleanMobile });

    return res.json({ success: true, message: "Password reset successfully! You can now login." });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
