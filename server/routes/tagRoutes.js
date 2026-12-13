
const express = require("express");
const router = express.Router();

const {
  getAllTags,
  createTag,
  getPostsByTag,
} = require("../controllers/tagController");

const protect = require("../middleware/authMiddleware");

// GET ALL TAGS
router.get("/", getAllTags);

// GET PUBLISHED POSTS BY TAG
router.get("/:slug/posts", getPostsByTag);

// CREATE TAG (LOGIN REQUIRED)
router.post("/", protect, createTag);

module.exports = router;
