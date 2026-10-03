const mongoose = require("mongoose");

const DepositSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  mobile: { type: String, required: true, index: true },
  amount: { type: Number, required: true },
  utr: { type: String, required: true, index: true },
  proof: { type: String, default: "" },
  method: { type: String, default: "UPI" },
  status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending", index: true },
  adminNote: { type: String, default: "" },
  processedAt: { type: Date },
  createdAt: { type: Date, default: Date.now, index: true }
});

module.exports = mongoose.models.Deposit || mongoose.model("Deposit", DepositSchema);
