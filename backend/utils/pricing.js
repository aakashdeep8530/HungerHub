import mongoose from "mongoose";
import foodModel from "../models/foodModel.js";
import couponModel from "../models/couponModel.js";
import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD, formatINR } from "../config/constants.js";

const round2 = (n) => Math.round(n * 100) / 100;

export const deliveryFeeFor = (subtotal) =>
  subtotal <= 0 || (FREE_DELIVERY_THRESHOLD > 0 && subtotal >= FREE_DELIVERY_THRESHOLD)
    ? 0
    : DELIVERY_FEE;

// Returns { discount } or throws an Error with a user-facing message.
export const evaluateCoupon = async (code, subtotal) => {
  const coupon = await couponModel.findOne({ code: String(code).trim().toUpperCase() });
  if (!coupon || !coupon.isActive) throw new Error("Invalid promo code");
  if (coupon.expiresAt && coupon.expiresAt < new Date()) throw new Error("This promo code has expired");
  if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit)
    throw new Error("This promo code has reached its usage limit");
  if (subtotal < coupon.minOrder)
    throw new Error(`Add items worth ${formatINR(round2(coupon.minOrder - subtotal))} more to use this code`);

  let discount =
    coupon.discountType === "percent" ? (subtotal * coupon.value) / 100 : coupon.value;
  if (coupon.discountType === "percent" && coupon.maxDiscount > 0)
    discount = Math.min(discount, coupon.maxDiscount);
  discount = round2(Math.min(discount, subtotal));
  return { coupon, discount };
};

/**
 * Builds a trusted order quote from what the client sent.
 * `items` may be a cart map ({ foodId: qty }) or an array of { _id, quantity }.
 * Prices always come from the database, never from the client.
 */
export const quoteOrder = async (items, couponCode) => {
  const wanted = Array.isArray(items)
    ? items.map((i) => [String(i._id ?? i.id), Number(i.quantity)])
    : Object.entries(items || {}).map(([id, q]) => [id, Number(q)]);

  const entries = wanted.filter(
    ([id, q]) => mongoose.isValidObjectId(id) && Number.isInteger(q) && q > 0
  );
  if (entries.length === 0) throw new Error("Your cart is empty");

  const foods = await foodModel.find({ _id: { $in: entries.map(([id]) => id) } });
  const byId = new Map(foods.map((f) => [String(f._id), f]));

  const lineItems = [];
  for (const [id, quantity] of entries) {
    const food = byId.get(id);
    if (!food) continue; // dish was removed from the menu
    if (!food.isAvailable) throw new Error(`${food.name} is currently unavailable`);
    lineItems.push({
      _id: String(food._id),
      name: food.name,
      price: food.price,
      image: food.image,
      category: food.category,
      quantity,
    });
  }
  if (lineItems.length === 0) throw new Error("Your cart is empty");

  const subtotal = round2(lineItems.reduce((s, i) => s + i.price * i.quantity, 0));
  const deliveryFee = deliveryFeeFor(subtotal);

  let discount = 0;
  let coupon = null;
  if (couponCode) {
    ({ coupon, discount } = await evaluateCoupon(couponCode, subtotal));
  }

  const amount = round2(subtotal + deliveryFee - discount);
  return { lineItems, subtotal, deliveryFee, discount, coupon, amount };
};
