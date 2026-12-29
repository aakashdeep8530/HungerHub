import mongoose from "mongoose";
import userModel from "../models/userModel.js";

const MAX_QTY = 50;

const loadCart = async (userId) => {
  const user = await userModel.findById(userId).select("cartData");
  if (!user) throw new Error("User not found");
  return { ...(user.cartData || {}) };
};
const saveCart = (userId, cartData) => userModel.findByIdAndUpdate(userId, { cartData });

// add one of an item
const addToCart = async (req, res) => {
  try {
    const { itemId } = req.body;
    if (!mongoose.isValidObjectId(itemId)) return res.json({ success: false, message: "Invalid item" });
    const cartData = await loadCart(req.userId);
    cartData[itemId] = Math.min((cartData[itemId] || 0) + 1, MAX_QTY);
    await saveCart(req.userId, cartData);
    res.json({ success: true, message: "Added to Cart", cartData });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

// remove one of an item
const removeFromCart = async (req, res) => {
  try {
    const cartData = await loadCart(req.userId);
    const { itemId } = req.body;
    if (cartData[itemId] > 1) cartData[itemId] -= 1;
    else delete cartData[itemId];
    await saveCart(req.userId, cartData);
    res.json({ success: true, message: "Removed from Cart", cartData });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

// remove an item entirely
const deleteFromCart = async (req, res) => {
  try {
    const cartData = await loadCart(req.userId);
    delete cartData[req.body.itemId];
    await saveCart(req.userId, cartData);
    res.json({ success: true, message: "Item removed", cartData });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

const clearCart = async (req, res) => {
  try {
    await saveCart(req.userId, {});
    res.json({ success: true, message: "Cart cleared", cartData: {} });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

// merge a guest cart ({ itemId: qty }) into the saved cart after login
const mergeCart = async (req, res) => {
  try {
    const cartData = await loadCart(req.userId);
    for (const [id, qty] of Object.entries(req.body.cartData || {})) {
      const n = Number(qty);
      if (!mongoose.isValidObjectId(id) || !Number.isInteger(n) || n <= 0) continue;
      cartData[id] = Math.min((cartData[id] || 0) + n, MAX_QTY);
    }
    await saveCart(req.userId, cartData);
    res.json({ success: true, cartData });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

// fetch user cart data
const getCart = async (req, res) => {
  try {
    const cartData = await loadCart(req.userId);
    res.json({ success: true, cartData });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

export { addToCart, removeFromCart, deleteFromCart, clearCart, mergeCart, getCart };
