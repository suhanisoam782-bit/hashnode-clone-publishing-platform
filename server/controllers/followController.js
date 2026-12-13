
const mongoose = require("mongoose");
const User = require("../models/User");
const Notification = require("../models/Notification");

// FOLLOW / UNFOLLOW USER
// POST /api/users/:userId/follow

const toggleFollow = async (req, res) => {
  try {
    const currentUserId = req.user._id;
    const targetUserId = req.params.userId;

    // Check valid MongoDB ID
    if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    // User cannot follow themselves
    if (currentUserId.toString() === targetUserId) {
      return res.status(400).json({
        success: false,
        message: "You cannot follow yourself",
      });
    }

    const targetUser = await User.findById(targetUserId);
    const currentUser = await User.findById(currentUserId);

    if (!targetUser || !currentUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const alreadyFollowing = currentUser.following.some(
      (id) => id.toString() === targetUserId
    );

    if (alreadyFollowing) {
      // UNFOLLOW
      currentUser.following.pull(targetUserId);
      targetUser.followers.pull(currentUserId);
    } else {
      // FOLLOW
      currentUser.following.addToSet(targetUserId);
      targetUser.followers.addToSet(currentUserId);
    }

    await currentUser.save();
    await targetUser.save();

    // CREATE NOTIFICATION ONLY WHEN FOLLOWING
    if (!alreadyFollowing) {
      await Notification.create({
        recipient: targetUserId,
        sender: currentUserId,
        type: "follow",
        message: `${currentUser.name} started following you`,
      });
    }

    return res.status(200).json({
      success: true,
      isFollowing: !alreadyFollowing,
      followersCount: targetUser.followers.length,
      followingCount: currentUser.following.length,
      message: alreadyFollowing
        ? "User unfollowed successfully"
        : "User followed successfully",
    });
  } catch (error) {
    console.error("Follow Error:", error);

    res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

module.exports = { toggleFollow };
