const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  mobile: { type: String, required: true, unique: true, index: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["user", "admin"], default: "user", index: true },
  balance: { type: Number, default: 0, min: 0 },
  status: { type: String, enum: ["active", "blocked"], default: "active", index: true },
  bankDetails: {
    upiId: { type: String, default: "" },
    bankName: { type: String, default: "" },
    accountHolder: { type: String, default: "" },
    accountNumber: { type: String, default: "" },
    ifscCode: { type: String, default: "" }
  },
  token: { type: String },
  referralCode: { type: String, default: "" },
  referredBy: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.User || mongoose.model("User", UserSchema);
