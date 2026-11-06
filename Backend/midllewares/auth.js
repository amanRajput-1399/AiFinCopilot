import jwt from "jsonwebtoken";
import User from "../models/User.js";

// 1. Protect Middleware (Token Verification)
export const protect = async (req, res, next) => {
  let token = req.headers.authorization;
  if (token && token.startsWith("Bearer")) {
    try {
      token = token.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Token payload standard ID structure extract
      const userId = decoded.id || decoded._id;
      req.user = { ...decoded, id: userId };

      next();
    } catch (err) {
      return res.status(401).json({ message: "Not authorized, token failed" });
    }
  } else {
    return res.status(401).json({ message: "No token provided" });
  }
};

// 2. Middleware to check if user has active Pro Plan (DB Fresh Status + Expiry Check)
export const requirePro = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?._id;
    if (!userId) {
      return res.status(401).json({ message: "User identity missing" });
    }

    // Fetch latest user status directly from Database
    const user = await User.findById(userId);

    if (!user || !user.isPro) {
      return res.status(403).json({
        message: "Pro feature access denied. Please upgrade your subscription.",
      });
    }

    // Subscription Expiry Validation Check (30 days limit)
    if (user.subscription?.endDate) {
      const isExpired = new Date() > new Date(user.subscription.endDate);
      if (isExpired) {
        // Auto-downgrade expired subscription in DB
        await User.findByIdAndUpdate(userId, {
          isPro: false,
          "subscription.status": "expired"
        });

        return res.status(403).json({
          message: "Your Pro plan has expired. Please renew your plan to continue.",
        });
      }
    }

    next();
  } catch (error) {
    console.error("RequirePro Middleware Error:", error);
    return res.status(500).json({ message: "Subscription authorization check failed" });
  }
};