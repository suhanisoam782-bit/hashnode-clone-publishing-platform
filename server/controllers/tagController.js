
const Tag = require("../models/Tag");
const Post = require("../models/Post");

// GET ALL TAGS WITH POST COUNTS
const getAllTags = async (req, res) => {
  try {
    const tags = await Tag.find().sort({ name: 1 });

    const tagsWithCounts = await Promise.all(
      tags.map(async (tag) => {
        const escapedName = tag.name.replace(
  /[.*+?^${}()|[\]\\]/g,
  "\\$&"
);

const postsCount = await Post.countDocuments({
  tags: { $regex: new RegExp(`^${escapedName}$`, "i") },
  status: "published",
});
        return {
          ...tag.toObject(),
          postsCount,
        };
      })
    );

    return res.status(200).json({
      success: true,
      totalTags: tagsWithCounts.length,
      tags: tagsWithCounts,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// CREATE OR REUSE TAGS
const createTag = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Tag name is required",
      });
    }

    const cleanName = name.trim().toLowerCase();
    const slug = cleanName
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    let tag = await Tag.findOne({ slug });

    if (tag) {
      return res.status(200).json({
        success: true,
        message: "Existing tag reused",
        tag,
      });
    }

    tag = await Tag.create({
      name: cleanName,
      slug,
      description: description || "",
    });

    return res.status(201).json({
      success: true,
      message: "Tag created successfully",
      tag,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET PUBLISHED POSTS BY TAG
// GET /api/tags/:slug/posts

const getPostsByTag = async (req, res) => {
  try {
    const { slug } = req.params;

    const tag = await Tag.findOne({ slug });

    if (!tag) {
      return res.status(404).json({
        success: false,
        message: "Tag not found",
      });
    }

    const escapedName = tag.name.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    const posts = await Post.find({
      tags: { $regex: new RegExp(`^${escapedName}$`, "i") },
      status: "published",
    })
      .populate("author", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      tag: tag.name,
      totalPosts: posts.length,
      posts,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
module.exports = {
  getAllTags,
  createTag,
  getPostsByTag,
};