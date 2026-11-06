import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    amount: { type: Number, required: true },
    category: { type: String, default: "General" },
    type: { type: String, enum: ["income", "expense"], default: "expense" },
    date: { type: Date, default: Date.now },
    // "Receipt Scan" ko enum me add kar diya:
    mode: { type: String, enum: ["Manual", "Voice AI", "OCR Receipt", "Receipt Scan"], default: "Manual" }
  },
  { timestamps: true }
);

export default mongoose.model("Transaction", transactionSchema);