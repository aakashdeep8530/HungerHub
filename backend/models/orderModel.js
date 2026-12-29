import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    items: { type: Array, required: true },
    subtotal: { type: Number, default: 0 },
    deliveryFee: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    couponCode: { type: String, default: "" },
    amount: { type: Number, required: true },
    address: { type: Object, required: true },
    paymentMethod: { type: String, enum: ["stripe", "cod"], default: "stripe" },
    stripeSessionId: { type: String, default: "" },
    status: { type: String, default: "Order Placed" },
    statusHistory: {
      type: [{ status: String, at: { type: Date, default: Date.now } }],
      default: [],
    },
    date: { type: Date, default: Date.now },
    payment: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const orderModel = mongoose.models.order || mongoose.model("order", orderSchema);

export default orderModel;
