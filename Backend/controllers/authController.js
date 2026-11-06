import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// Helper function to calculate remaining days & handle auto-expiry
const checkAndUpdateProStatus = async (user) => {
  if (user.isPro && user.subscription?.endDate) {
    const now = new Date();
    const endDate = new Date(user.subscription.endDate);

    // Agar 30 din poore ho gaye toh plan expire kardo
    if (now > endDate) {
      user.isPro = false;
      user.subscription.status = "expired";
      user.subscription.plan = "free";
      await user.save();
    }
  }

  // Calculate remaining days
  let daysRemaining = 0;
  if (user.isPro && user.subscription?.endDate) {
    const diff = new Date(user.subscription.endDate) - new Date();
    daysRemaining = Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }

  return daysRemaining;
};

// 1. Register User
export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Please fill all fields" });
    }

    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    const secretKey = process.env.JWT_SECRET || "mysecretkey123456";

    const token = jwt.sign({ id: user._id.toString() }, secretKey, {
      expiresIn: "7d",
    });

    return res.status(201).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        isPro: user.isPro || false,
        subscription: user.subscription,
        daysRemaining: 0,
      },
      token,
    });
  } catch (err) {
    console.error("Register Error:", err);
    return res.status(500).json({ message: err.message || "Server Error" });
  }
};

// 2. Login User
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Please fill all fields" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Auto-Expiry check aur remaining days calculation
    const daysRemaining = await checkAndUpdateProStatus(user);

    const secretKey = process.env.JWT_SECRET || "mysecretkey123456";

    const token = jwt.sign({ id: user._id.toString() }, secretKey, {
      expiresIn: "7d",
    });

    return res.status(200).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        isPro: user.isPro,
        subscription: user.subscription,
        daysRemaining: daysRemaining,
      },
      token,
    });
  } catch (err) {
    console.error("Login Error:", err);
    return res.status(500).json({ message: err.message || "Server Error" });
  }
};