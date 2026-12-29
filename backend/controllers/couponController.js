import couponModel from "../models/couponModel.js";
import { evaluateCoupon } from "../utils/pricing.js";
import { formatINR } from "../config/constants.js";

// public: check a code against a subtotal
const validateCoupon = async (req, res) => {
  try {
    const subtotal = Number(req.body.subtotal) || 0;
    const { coupon, discount } = await evaluateCoupon(req.body.code || "", subtotal);
    res.json({
      success: true,
      message: `Promo code applied! You saved ${formatINR(discount)}`,
      data: { code: coupon.code, discount, description: coupon.description },
    });
  } catch (error) {
    res.json({ success: false, message: error.message || "Invalid promo code" });
  }
};

// public: active, non-expired coupons to advertise on the site
const publicCoupons = async (req, res) => {
  try {
    const now = new Date();
    const coupons = await couponModel
      .find({ isActive: true, $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }] })
      .select("code description discountType value minOrder maxDiscount")
      .limit(6);
    res.json({ success: true, data: coupons });
  } catch (error) {
    res.json({ success: false, message: "Error" });
  }
};

// admin
const listCoupons = async (req, res) => {
  const coupons = await couponModel.find({}).sort({ createdAt: -1 });
  res.json({ success: true, data: coupons });
};

const createCoupon = async (req, res) => {
  try {
    const { code, description, discountType, value, minOrder, maxDiscount, expiresAt, usageLimit } = req.body;
    if (!code || !value) return res.json({ success: false, message: "Code and value are required" });
    if (discountType === "percent" && (value <= 0 || value > 100))
      return res.json({ success: false, message: "Percent must be between 1 and 100" });
    const coupon = await couponModel.create({
      code,
      description,
      discountType,
      value: Number(value),
      minOrder: Number(minOrder) || 0,
      maxDiscount: Number(maxDiscount) || 0,
      usageLimit: Number(usageLimit) || 0,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
    });
    res.json({ success: true, message: "Coupon created", data: coupon });
  } catch (error) {
    const message = error.code === 11000 ? "A coupon with this code already exists" : "Error creating coupon";
    res.json({ success: false, message });
  }
};

const toggleCoupon = async (req, res) => {
  const coupon = await couponModel.findById(req.body.id);
  if (!coupon) return res.json({ success: false, message: "Coupon not found" });
  coupon.isActive = !coupon.isActive;
  await coupon.save();
  res.json({ success: true, message: coupon.isActive ? "Coupon activated" : "Coupon deactivated", data: coupon });
};

const deleteCoupon = async (req, res) => {
  await couponModel.findByIdAndDelete(req.body.id);
  res.json({ success: true, message: "Coupon deleted" });
};

export { validateCoupon, publicCoupons, listCoupons, createCoupon, toggleCoupon, deleteCoupon };
