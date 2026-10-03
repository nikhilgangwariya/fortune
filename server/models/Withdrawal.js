const mongoose = require("mongoose");

const WithdrawalSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  mobile: { type: String, required: true, index: true },
  amount: { type: Number, required: true },
  status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending", index: true },
  bankDetails: {
    upiId: { type: String, default: "" },
    bankName: { type: String, default: "" },
    accountHolder: { type: String, default: "" },
    accountNumber: { type: String, default: "" },
    ifscCode: { type: String, default: "" }
  },
  adminNote: { type: String, default: "" },
  processedAt: { type: Date },
  createdAt: { type: Date, default: Date.now, index: true }
});

module.exports = mongoose.models.Withdrawal || mongoose.model("Withdrawal", WithdrawalSchema);
