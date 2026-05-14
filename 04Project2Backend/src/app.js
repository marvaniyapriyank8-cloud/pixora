const express = require("express");
const multer = require("multer");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const morgan = require("morgan");

const uploadFile = require("./services/storage.service");
const postModel = require("./models/postModel");
const authRoutes = require("./routes/authRoutes");
const protect = require("./middleware/authMiddleware");

const app = express();

app.use(helmet());
app.use(morgan("dev"));
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true,
}));
app.use(express.json());

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { message: "Too many requests. Please try again later." },
});
app.use(limiter);

app.use("/auth", authRoutes);

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPEG, PNG, WEBP, and GIF images are allowed."));
    }
  },
});

// POST /create-post
app.post("/create-post", protect, upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Image file is required." });
    }
    const { caption } = req.body;
    if (!caption || caption.trim() === "") {
      return res.status(400).json({ message: "Caption is required." });
    }

    const result = await uploadFile(req.file.buffer, req.file.originalname);
    const post = await postModel.create({
      image: result.url,
      caption: caption.trim(),
      user: req.user._id,
    });

    return res.status(201).json({ message: "Post created successfully.", post });
  } catch (err) {
    console.error("Create post error:", err.message);
    return res.status(500).json({ message: err.message || "Internal server error." });
  }
});

// GET /posts
app.get("/posts", protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const posts = await postModel
      .find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("user", "name");

    const total = await postModel.countDocuments();

    return res.status(200).json({
      message: "Posts fetched successfully.",
      posts,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    console.error("Fetch posts error:", err.message);
    return res.status(500).json({ message: "Internal server error." });
  }
});

// DELETE /posts/:id
app.delete("/posts/:id", protect, async (req, res) => {
  try {
    const post = await postModel.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found." });

    if (post.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to delete this post." });
    }

    await post.deleteOne();
    return res.status(200).json({ message: "Post deleted successfully." });
  } catch (err) {
    console.error("Delete post error:", err.message);
    return res.status(500).json({ message: "Internal server error." });
  }
});

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError || err.message) {
    return res.status(400).json({ message: err.message });
  }
  next(err);
});

module.exports = app;