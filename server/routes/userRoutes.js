
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  updateUserProfile,
} = require("../controllers/authController");

const {
  toggleFollow,
} = require("../controllers/followController");

// GET LOGGED-IN USER PROFILE
router.get("/profile", protect, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Protected profile accessed successfully",
    user: {
      id: req.user._id,
      name: req.user.name,
      username: req.user.username,
      email: req.user.email,
      bio: req.user.bio,
      profileImage: req.user.profileImage,
      following: req.user.following,
    },
  });
});

// UPDATE USER PROFILE
router.put("/profile", protect, updateUserProfile);

// FOLLOW / UNFOLLOW USER
router.post("/:userId/follow", protect, toggleFollow);

module.exports = router;
