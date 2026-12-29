import Stripe from "stripe";
import mongoose from "mongoose";
import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import couponModel from "../models/couponModel.js";
import { quoteOrder } from "../utils/pricing.js";
import { CANCELLABLE_STATUSES, CURRENCY, ORDER_STATUSES } from "../config/constants.js";

const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;
export const stripeEnabled = () => Boolean(stripe);

const REQUIRED_ADDRESS_FIELDS = ["firstName", "lastName", "email", "street", "city", "state", "zipcode", "country", "phone"];
const toCents = (n) => Math.round(n * 100);

// Marks an order as confirmed: clears cart and counts coupon usage.
const finalizeOrder = async (order) => {
  await userModel.findByIdAndUpdate(order.userId, { cartData: {} });
  if (order.couponCode) {
    await couponModel.updateOne({ code: order.couponCode }, { $inc: { usedCount: 1 } });
  }
};

// placing user order for frontend
const placeOrder = async (req, res) => {
  const frontend_url = process.env.FRONTEND_URL || "http://localhost:5173";
  try {
    const { items, address = {}, couponCode = "", paymentMethod = "stripe" } = req.body;

    const missing = REQUIRED_ADDRESS_FIELDS.filter((f) => !String(address[f] || "").trim());
    if (missing.length) return res.json({ success: false, message: "Please fill in your full delivery address" });
    if (!["stripe", "cod"].includes(paymentMethod))
      return res.json({ success: false, message: "Unknown payment method" });
    if (paymentMethod === "stripe" && !stripe)
      return res.json({ success: false, message: "Card payments are not configured. Please choose Cash on Delivery." });

    let quote;
    try {
      quote = await quoteOrder(items, couponCode);
    } catch (e) {
      return res.json({ success: false, message: e.message });
    }

    const order = new orderModel({
      userId: req.userId,
      items: quote.lineItems,
      subtotal: quote.subtotal,
      deliveryFee: quote.deliveryFee,
      discount: quote.discount,
      couponCode: quote.coupon ? quote.coupon.code : "",
      amount: quote.amount,
      address,
      paymentMethod,
      statusHistory: [{ status: "Order Placed", at: new Date() }],
    });

    if (req.body.saveAddress) {
      await userModel.findByIdAndUpdate(req.userId, { address, phone: address.phone });
    }

    if (paymentMethod === "cod") {
      await order.save();
      await finalizeOrder(order);
      return res.json({ success: true, message: "Order placed", orderId: order._id });
    }

    const line_items = quote.lineItems.map((item) => ({
      price_data: {
        currency: CURRENCY,
        product_data: { name: item.name },
        unit_amount: toCents(item.price),
      },
      quantity: item.quantity,
    }));
    if (quote.deliveryFee > 0) {
      line_items.push({
        price_data: {
          currency: CURRENCY,
          product_data: { name: "Delivery Charges" },
          unit_amount: toCents(quote.deliveryFee),
        },
        quantity: 1,
      });
    }

    let discounts;
    if (quote.discount > 0) {
      const stripeCoupon = await stripe.coupons.create({
        amount_off: toCents(quote.discount),
        currency: CURRENCY,
        duration: "once",
        name: quote.coupon.code,
      });
      discounts = [{ coupon: stripeCoupon.id }];
    }

    await order.save();
    const session = await stripe.checkout.sessions.create({
      line_items,
      discounts,
      mode: "payment",
      customer_email: address.email,
      metadata: { orderId: String(order._id) },
      success_url: `${frontend_url}/verify?success=true&orderId=${order._id}`,
      cancel_url: `${frontend_url}/verify?success=false&orderId=${order._id}`,
    });
    order.stripeSessionId = session.id;
    await order.save();

    res.json({ success: true, session_url: session.url, orderId: order._id });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Could not place order" });
  }
};

// Confirms a Stripe checkout by asking Stripe, instead of trusting the redirect URL.
const verifyOrder = async (req, res) => {
  const { orderId } = req.body;
  try {
    if (!mongoose.isValidObjectId(orderId)) return res.json({ success: false, message: "Invalid order" });
    const order = await orderModel.findById(orderId);
    if (!order) return res.json({ success: false, message: "Order not found" });
    if (order.payment) return res.json({ success: true, message: "Paid" });

    let paid = false;
    if (stripe && order.stripeSessionId) {
      const session = await stripe.checkout.sessions.retrieve(order.stripeSessionId);
      paid = session.payment_status === "paid";
    }

    if (paid) {
      order.payment = true;
      await order.save();
      await finalizeOrder(order);
      return res.json({ success: true, message: "Paid" });
    }
    await orderModel.findByIdAndDelete(orderId);
    res.json({ success: false, message: "Payment was not completed" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

// price preview for the checkout page
const quote = async (req, res) => {
  try {
    const q = await quoteOrder(req.body.items, req.body.couponCode);
    res.json({
      success: true,
      data: { subtotal: q.subtotal, deliveryFee: q.deliveryFee, discount: q.discount, amount: q.amount },
    });
  } catch (e) {
    res.json({ success: false, message: e.message });
  }
};

// user orders for frontend (hides abandoned, unpaid card orders)
const userOrders = async (req, res) => {
  try {
    const orders = await orderModel
      .find({ userId: req.userId, $or: [{ paymentMethod: "cod" }, { payment: true }] })
      .sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

const cancelOrder = async (req, res) => {
  try {
    const order = await orderModel.findOne({ _id: req.body.orderId, userId: req.userId });
    if (!order) return res.json({ success: false, message: "Order not found" });
    if (!CANCELLABLE_STATUSES.includes(order.status))
      return res.json({ success: false, message: "This order can no longer be cancelled" });
    order.status = "Cancelled";
    order.statusHistory.push({ status: "Cancelled", at: new Date() });
    await order.save();
    res.json({ success: true, message: "Order cancelled", data: order });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

// Listing orders for admin panel
const listOrders = async (req, res) => {
  try {
    const filter = { $or: [{ paymentMethod: "cod" }, { payment: true }] };
    if (req.query.status && req.query.status !== "All") filter.status = req.query.status;
    const orders = await orderModel.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

// api for updating status (admin)
const updateStatus = async (req, res) => {
  try {
    const { orderId, status } = req.body;
    if (!ORDER_STATUSES.includes(status)) return res.json({ success: false, message: "Unknown status" });
    const order = await orderModel.findById(orderId);
    if (!order) return res.json({ success: false, message: "Order not found" });
    order.status = status;
    order.statusHistory.push({ status, at: new Date() });
    // Cash on delivery is paid once delivered.
    if (status === "Delivered" && order.paymentMethod === "cod") order.payment = true;
    await order.save();
    res.json({ success: true, message: "Status Updated Successfully", data: order });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

export { placeOrder, verifyOrder, quote, userOrders, cancelOrder, listOrders, updateStatus };
