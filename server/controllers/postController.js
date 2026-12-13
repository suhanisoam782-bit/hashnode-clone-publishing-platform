
const mongoose = require("mongoose");
const Post = require("../models/Post");
const Comment = require("../models/Comment");
const Notification = require("../models/Notification");
const Tag = require("../models/Tag");

// CHECK VALID MONGODB ID
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// NORMALIZE TAGS AND SAVE THEM IN TAG COLLECTION
const syncTags = async (tags) => {
  if (!Array.isArray(tags)) return [];

  const cleanTags = [
    ...new Set(
      tags
        .filter((tag) => typeof tag === "string")
        .map((tag) => tag.trim().toLowerCase())
        .filter(Boolean)
    ),
  ];

  for (const name of cleanTags) {
    const slug = name
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    if (!slug) continue;

    await Tag.findOneAndUpdate(
      { slug },
      {
        $setOnInsert: {
          name,
          slug,
        },
      },
      {
        upsert: true,
        new: true,
      }
    );
  }

  return cleanTags;
};

// CREATE BLOG
const createPost = async (req, res) => {
  try {
    const { title, content, coverImage, tags, status } = req.body;

    if (!title?.trim() || !content?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Title and content are required",
      });
    }

    const validTags = await syncTags(tags);

    const post = await Post.create({
      title: title.trim(),
      content,
      coverImage: coverImage || "",
      tags: validTags,
      status: status || "published",
      author: req.user._id,
    });

    await post.populate("author", "name username profileImage");

    return res.status(201).json({
      success: true,
      message: "Blog created successfully",
      post,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL PUBLISHED BLOGS
const getAllPosts = async (req, res) => {
  try {
    const posts = await Post.find({ status: "published" })
      .populate("author", "name username profileImage")
      .sort({ createdAt: -1 });

    const postsWithCommentCount = await Promise.all(
      posts.map(async (post) => {
        const commentsCount = await Comment.countDocuments({
          post: post._id,
        });

        return {
          ...post.toObject(),
          commentsCount,
        };
      })
    );

    return res.status(200).json({
      success: true,
      totalPosts: postsWithCommentCount.length,
      posts: postsWithCommentCount,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET MY POSTS (DRAFT + PUBLISHED)
const getMyPosts = async (req, res) => {
  try {
    const posts = await Post.find({
      author: req.user._id,
    })
      .populate("author", "name username profileImage")
      .sort({ createdAt: -1 });

    const postsWithCommentCount = await Promise.all(
      posts.map(async (post) => {
        const commentsCount = await Comment.countDocuments({
          post: post._id,
        });

        return {
          ...post.toObject(),
          commentsCount,
        };
      })
    );

    return res.status(200).json({
      success: true,
      totalPosts: postsWithCommentCount.length,
      posts: postsWithCommentCount,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET SINGLE PUBLISHED BLOG
const getPostById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blog ID",
      });
    }

    const post = await Post.findById(id)
      .populate("author", "name username profileImage");

    if (!post || post.status !== "published") {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    return res.status(200).json({
      success: true,
      post,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE BLOG
const updatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, coverImage, tags, status } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blog ID",
      });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to update this blog",
      });
    }

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({
          success: false,
          message: "Title cannot be empty",
        });
      }

      post.title = title.trim();
    }

    if (content !== undefined) {
      if (!content.trim()) {
        return res.status(400).json({
          success: false,
          message: "Content cannot be empty",
        });
      }

      post.content = content;
    }

    if (coverImage !== undefined) {
      post.coverImage = coverImage;
    }

    if (tags !== undefined) {
      if (!Array.isArray(tags)) {
        return res.status(400).json({
          success: false,
          message: "Tags must be an array",
        });
      }

      post.tags = await syncTags(tags);
    }

    if (status !== undefined) {
      if (!["draft", "published"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Status must be draft or published",
        });
      }

      post.status = status;
    }

    await post.save();
    await post.populate("author", "name username profileImage");

    return res.status(200).json({
      success: true,
      message: "Blog updated successfully",
      post,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE BLOG
const deletePost = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blog ID",
      });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to delete this blog",
      });
    }

    await Comment.deleteMany({ post: post._id });
    await post.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Blog and its comments deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// LIKE / UNLIKE BLOG
const toggleLike = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blog ID",
      });
    }

    const post = await Post.findById(id);

    if (!post || post.status !== "published") {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    const userId = req.user._id;

    const alreadyLiked = post.likes.some(
      (likedUserId) => likedUserId.toString() === userId.toString()
    );

    if (alreadyLiked) {
      post.likes.pull(userId);
    } else {
      post.likes.addToSet(userId);
    }

    await post.save();

    if (
      !alreadyLiked &&
      post.author.toString() !== userId.toString()
    ) {
      await Notification.create({
        recipient: post.author,
        sender: userId,
        type: "like",
        message: `${req.user.name} liked your blog`,
        post: post._id,
      });
    }

    return res.status(200).json({
      success: true,
      message: alreadyLiked
        ? "Blog unliked successfully"
        : "Blog liked successfully",
      isLiked: !alreadyLiked,
      likesCount: post.likes.length,
    });
  } catch (error) {
    console.error("Like Notification Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// EXPORT CONTROLLERS
module.exports = {
  createPost,
  getAllPosts,
  getMyPosts,
  getPostById,
  updatePost,
  deletePost,
  toggleLike,
};
