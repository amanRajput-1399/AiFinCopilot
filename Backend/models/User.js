import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    isPro: { type: Boolean, default: false },
    subscription: {
      plan: { type: String, default: "free" },
      status: { type: String, default: "none" },
      startDate: { type: Date },
      endDate: { type: Date },
      paymentId: { type: String }
    }
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);