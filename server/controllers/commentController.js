
const Comment = require("../models/Comment");
const Post = require("../models/Post");

// =====================================
// CREATE COMMENT
// POST /api/posts/:postId/comments
// =====================================

const createComment = async (req, res) => {
  try {
    const { content } = req.body;
    const { postId } = req.params;

    // Check empty comment
    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot be empty",
      });
    }

    // Check whether post exists
    const post = await Post.findById(postId);

    if (!post || post.status !== "published") {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    // Save comment
    const comment = await Comment.create({
      post: postId,
      author: req.user._id,
      content: content.trim(),
    });

    // Populate author details
    await comment.populate("author", "name username profileImage");

    return res.status(201).json({
      success: true,
      message: "Comment added successfully",
      comment,
    });

  } catch (error) {
    console.error("Create Comment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to add comment",
    });
  }
};


// =====================================
// GET COMMENTS
// GET /api/posts/:postId/comments
// =====================================

const getPostComments = async (req, res) => {
  try {
    const { postId } = req.params;

    const post = await Post.findById(postId);

    if (!post || post.status !== "published") {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    const comments = await Comment.find({
      post: postId,
    })
      .populate("author", "name username profileImage")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      totalComments: comments.length,
      comments,
    });

  } catch (error) {
    console.error("Get Comments Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch comments",
    });
  }
};


// =====================================
// DELETE COMMENT
// DELETE /api/posts/:postId/comments/:commentId
// =====================================

const deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;

    const comment = await Comment.findById(commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
      });
    }

    // Only comment owner can delete
    if (
      comment.author.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own comments",
      });
    }

    await comment.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Comment deleted successfully",
    });

  } catch (error) {
    console.error("Delete Comment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete comment",
    });
  }
};


// EXPORT CONTROLLERS

module.exports = {
  createComment,
  getPostComments,
  deleteComment,
};
