const express = require("express");
const jwt = require("jsonwebtoken");
const userModel = require("../models/userModel");

const router = express.Router();

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });

router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ message: "All fields are required." });

    if (password.length < 6)
      return res.status(400).json({ message: "Password must be at least 6 characters." });

    const existing = await userModel.findOne({ email });
    if (existing)
      return res.status(400).json({ message: "Email is already registered." });

    const user = await userModel.create({ name, email, password });
    const token = generateToken(user._id);

    return res.status(201).json({
      message: "Account created.",
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });

  } catch (err) {
    console.error("Register error detail:", err); // <-- this will now show the real error
    return res.status(500).json({ message: err.message || "Registration failed." });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ message: "Email and password are required." });

    const user = await userModel.findOne({ email });
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: "Invalid email or password." });

    const token = generateToken(user._id);

    return res.status(200).json({
      message: "Login successful.",
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });

  } catch (err) {
    console.error("Login error detail:", err); // <-- shows real error
    return res.status(500).json({ message: err.message || "Login failed." });
  }
});

module.exports = router;