const mongoose = require("mongoose");

const BetSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  mobile: { type: String, required: true, index: true },
  gameName: { type: String, required: true, index: true },
  betType: { type: String, required: true },
  digit: { type: String, required: true },
  amount: { type: Number, required: true },
  session: { type: String, default: "Open" }, // "Open" | "Close"
  status: { type: String, enum: ["Pending", "Won", "Lost", "Void"], default: "Pending", index: true },
  winAmount: { type: Number, default: 0 },
  adminNote: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now, index: true }
});

module.exports = mongoose.models.Bet || mongoose.model("Bet", BetSchema);
