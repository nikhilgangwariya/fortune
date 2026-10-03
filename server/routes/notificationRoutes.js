const express = require("express");
const Notification = require("../models/Notification");
const User = require("../models/User");

const router = express.Router();

async function getUserFromAuth(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return null;
  const token = authHeader.replace("Bearer ", "").trim();
  return await User.findOne({ token });
}

// Get User Notifications (and Public Broadcasts)
router.get("/", async (req, res) => {
  try {
    const user = await getUserFromAuth(req);
    const filter = user
      ? { $or: [{ mobile: user.mobile }, { mobile: "ALL" }, { mobile: "" }] }
      : { $or: [{ mobile: "ALL" }, { mobile: "" }] };

    const notifs = await Notification.find(filter).sort({ createdAt: -1 }).limit(50);
    return res.json({ success: true, notifications: notifs });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message, notifications: [] });
  }
});

// Mark Single Notification Read
router.post("/:id/read", async (req, res) => {
  try {
    const user = await getUserFromAuth(req);
    if (!user) return res.status(401).json({ success: false, message: "Unauthorized" });

    await Notification.updateOne(
      {
        $or: [{ id: req.params.id }, { _id: req.params.id }],
        $or: [{ mobile: user.mobile }, { mobile: "ALL" }]
      },
      { $set: { read: true } }
    );

    return res.json({ success: true, message: "Notification marked read" });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Mark All Notifications Read
router.post("/mark-all-read", async (req, res) => {
  try {
    const user = await getUserFromAuth(req);
    if (!user) return res.status(401).json({ success: false, message: "Unauthorized" });

    await Notification.updateMany(
      { $or: [{ mobile: user.mobile }, { mobile: "ALL" }] },
      { $set: { read: true } }
    );

    return res.json({ success: true, message: "All notifications marked read" });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
