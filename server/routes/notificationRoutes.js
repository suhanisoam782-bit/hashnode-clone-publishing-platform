
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} = require("../controllers/notificationController");

// GET ALL NOTIFICATIONS
router.get("/", protect, getNotifications);

// MARK ALL NOTIFICATIONS AS READ
router.put("/read-all", protect, markAllNotificationsRead);

// MARK SINGLE NOTIFICATION AS READ
router.put("/:id/read", protect, markNotificationRead);

module.exports = router;

