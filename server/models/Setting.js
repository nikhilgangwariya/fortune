const mongoose = require("mongoose");

const SettingSchema = new mongoose.Schema({
  key: { type: String, default: "main", unique: true },
  merchantUpi: { type: String, default: "nikhilgangwar@slc" },
  merchantName: { type: String, default: "Sara999" },
  qrCodeUrl: { type: String, default: "" },
  welcomeBonus: { type: Number, default: 30 },
  referralBonus: { type: Number, default: 50 },
  minBet: { type: Number, default: 10 },
  minDeposit: { type: Number, default: 50 },
  minWithdraw: { type: Number, default: 100 },
  whatsappNumber: { type: String, default: "+919672204837" },
  telegramHandle: { type: String, default: "sara999_support" },
  callSupportNumber: { type: String, default: "+919672204837" },
  smsProvider: { type: String, default: "fast2sms" },
  smsApiKey: { type: String, default: "" },
  oneSignalAppId: { type: String, default: "" },
  oneSignalRestApiKey: { type: String, default: "" },
  appVersion: { type: String, default: "1.0.0" },
  appUpdateUrl: { type: String, default: "/Sara999.apk" },
  forceUpdate: { type: Boolean, default: false },
  updateMessage: { type: String, default: "A new version of Sara999 is available. Please update now!" },
  adminMobile: { type: String, default: "9672204837" },
  adminPassword: { type: String, default: "rana0123" },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.Setting || mongoose.model("Setting", SettingSchema);
