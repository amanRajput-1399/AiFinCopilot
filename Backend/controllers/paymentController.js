import axios from "axios";
import User from "../models/User.js";
import dotenv from "dotenv";

dotenv.config();

const CASHFREE_APP_ID = process.env.CASHFREE_APP_ID;
const CASHFREE_SECRET_KEY = process.env.CASHFREE_SECRET_KEY;
const CASHFREE_ENV = process.env.CASHFREE_ENV || "SANDBOX";

const BASE_URL = CASHFREE_ENV === "PRODUCTION" 
  ? "https://api.cashfree.com/pg/orders" 
  : "https://sandbox.cashfree.com/pg/orders";

// 1. Create Cashfree Order Session
export const createOrder = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;
    if (!userId) {
      return res.status(401).json({ error: "User not authenticated" });
    }

    const user = await User.findById(userId);

    const orderPayload = {
      order_amount: 299,
      order_currency: "INR",
      order_id: `ORDER_${Date.now()}_${userId.toString().slice(-4)}`,
      customer_details: {
        customer_id: userId.toString(),
        customer_name: user?.name || "Aman",
        customer_email: user?.email || "user@example.com",
        customer_phone: "9999999999"
      },
      order_meta: {
        return_url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/upgrade?order_id={order_id}`
      }
    };

    const response = await axios.post(BASE_URL, orderPayload, {
      headers: {
        "x-client-id": CASHFREE_APP_ID,
        "x-client-secret": CASHFREE_SECRET_KEY,
        "x-api-version": "2023-08-01",
        "Content-Type": "application/json"
      }
    });

    const { payment_session_id, order_id } = response.data;

    if (!payment_session_id) {
      return res.status(500).json({ error: "Payment session key missing from Cashfree response" });
    }

    return res.status(200).json({
      success: true,
      payment_session_id: payment_session_id,
      order_id: order_id
    });

  } catch (err) {
    console.error("Cashfree Order Error Details:", err.response?.data || err.message);
    return res.status(500).json({ 
      error: "Payment creation failed",
      details: err.response?.data?.message || err.message 
    });
  }
};

// 2. Verify Payment & Upgrade to Pro
export const verifyPayment = async (req, res) => {
  try {
    const { orderId } = req.body;
    const userId = req.user?.id || req.user?._id;

    if (!userId) {
      return res.status(401).json({ error: "User not authenticated" });
    }

    if (!orderId) {
      return res.status(400).json({ error: "Order ID is missing in request" });
    }

    // Step A: Check Order Status directly from Cashfree Orders Endpoint
    const orderRes = await axios.get(`${BASE_URL}/${orderId}`, {
      headers: {
        "x-client-id": CASHFREE_APP_ID,
        "x-client-secret": CASHFREE_SECRET_KEY,
        "x-api-version": "2023-08-01"
      }
    });

    let isSuccess = orderRes.data?.order_status === "PAID";

    // Step B: Fallback check on /payments array if Order Status is pending
    if (!isSuccess) {
      const paymentsRes = await axios.get(`${BASE_URL}/${orderId}/payments`, {
        headers: {
          "x-client-id": CASHFREE_APP_ID,
          "x-client-secret": CASHFREE_SECRET_KEY,
          "x-api-version": "2023-08-01"
        }
      });
      const paymentList = paymentsRes.data || [];
      isSuccess = Array.isArray(paymentList) && paymentList.some(payment => payment.payment_status === "SUCCESS");
    }

    if (isSuccess) {
      const startDate = new Date();
      const endDate = new Date();
      endDate.setDate(startDate.getDate() + 30);

      const updatedUser = await User.findByIdAndUpdate(
        userId,
        {
          isPro: true,
          subscription: {
            plan: "pro",
            status: "active",
            startDate: startDate,
            endDate: endDate,
            paymentId: orderId
          }
        },
        { new: true }
      );

      return res.status(200).json({ 
        success: true,
        status: "SUCCESS", 
        message: "Upgraded to Pro successfully!",
        user: updatedUser 
      });
    } else {
      return res.status(400).json({ success: false, status: "FAILED", message: "Payment verification failed or pending" });
    }
  } catch (err) {
    console.error("Cashfree Verify Error Details:", err.response?.data || err.message);
    return res.status(500).json({ success: false, error: "Verification failed on server" });
  }
};