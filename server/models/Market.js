const mongoose = require("mongoose");

const MarketSchema = new mongoose.Schema({
  gameName: { type: String, required: true, unique: true, index: true },
  openTime: { type: String, required: true },
  closeTime: { type: String, required: true },
  openPana: { type: String, default: "***" },
  closedDigit: { type: String, default: "**" },
  closePana: { type: String, default: "***" },
  status: { type: String, default: "Running" },
  declared: { type: Boolean, default: false },
  enabled: { type: Boolean, default: true },
  lastDeclaredAt: { type: Date },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.Market || mongoose.model("Market", MarketSchema);
