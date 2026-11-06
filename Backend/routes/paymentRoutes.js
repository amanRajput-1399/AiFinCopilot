import express from "express";
import { createOrder, verifyPayment } from "../controllers/paymentController.js";
import { protect } from "../midllewares/auth.js";

const router = express.Router();

// Support both /create-order and /create-session endpoints
router.post("/create-order", protect, createOrder);
router.post("/create-session", protect, createOrder); 

router.post("/verify-payment", protect, verifyPayment);

export default router;