const mongoose = require("mongoose");

const OtpSchema = new mongoose.Schema({
  mobile: { type: String, required: true, index: true },
  otp: { type: String, required: true },
  expiresAt: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.Otp || mongoose.model("Otp", OtpSchema);
