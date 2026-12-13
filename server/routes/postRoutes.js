
const express = require("express");
const router = express.Router();

// Middleware
const protect = require("../middleware/authMiddleware");

// Post Controllers
const {
  createPost,
  getAllPosts,
  getPostById,
  updatePost,
  deletePost,
  toggleLike,
  getMyPosts,
} = require("../controllers/postController");

// Comment Controllers
const {
  createComment,
  getPostComments,
  deleteComment,
} = require("../controllers/commentController");

// GET ALL PUBLISHED BLOGS
router.get("/", getAllPosts);

// GET ALL COMMENTS OF A BLOG
router.get("/:postId/comments", getPostComments);

// ADD COMMENT
router.post("/:postId/comments", protect, createComment);

// DELETE COMMENT
router.delete("/:postId/comments/:commentId", protect, deleteComment);

// LIKE / UNLIKE BLOG
router.post("/:id/like", protect, toggleLike);

// CREATE BLOG
router.post("/", protect, createPost);

// UPDATE BLOG
router.put("/:id", protect, updatePost);

// DELETE BLOG
router.delete("/:id", protect, deletePost);
router.get("/mine", protect, getMyPosts);

// GET SINGLE BLOG
router.get("/:id", getPostById);

module.exports = router;
