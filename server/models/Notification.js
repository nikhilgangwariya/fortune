const mongoose = require("mongoose");

const NotificationSchema = new mongoose.Schema({
  id: { type: String, required: true, index: true },
  mobile: { type: String, required: true, index: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now, index: true }
});

module.exports = mongoose.models.Notification || mongoose.model("Notification", NotificationSchema);
