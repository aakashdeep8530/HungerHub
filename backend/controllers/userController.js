import userModel from "../models/userModel.js";
import foodModel from "../models/foodModel.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import validator from "validator";

const createToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });

const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone || "",
  address: user.address || {},
  favorites: user.favorites || [],
  createdAt: user.createdAt,
});

// login user
const loginUser = async (req, res) => {
  const { email = "", password = "" } = req.body;
  try {
    const raw = String(email).trim();
    // older accounts may have been stored with mixed-case emails
    const user = await userModel.findOne({ $or: [{ email: raw.toLowerCase() }, { email: raw }] });
    if (!user) return res.json({ success: false, message: "User doesn't exist" });
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.json({ success: false, message: "Invalid credentials" });
    res.json({ success: true, token: createToken(user._id), role: user.role, user: publicUser(user) });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

// register user
const registerUser = async (req, res) => {
  const { name = "", email = "", password = "" } = req.body;
  try {
    if (!name.trim()) return res.json({ success: false, message: "Please enter your name" });
    if (!validator.isEmail(email)) return res.json({ success: false, message: "Please enter a valid email" });
    if (password.length < 8)
      return res.json({ success: false, message: "Password must be at least 8 characters" });

    const exists = await userModel.findOne({ $or: [{ email: email.toLowerCase().trim() }, { email: email.trim() }] });
    if (exists) return res.json({ success: false, message: "User already exists" });

    const salt = await bcrypt.genSalt(Number(process.env.SALT) || 10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const user = await userModel.create({ name: name.trim(), email, password: hashedPassword });
    res.json({ success: true, token: createToken(user._id), role: user.role, user: publicUser(user) });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await userModel.findById(req.userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    res.json({ success: true, data: publicUser(user) });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, phone, address } = req.body;
    const update = {};
    if (name !== undefined) {
      if (!String(name).trim()) return res.json({ success: false, message: "Name cannot be empty" });
      update.name = String(name).trim();
    }
    if (phone !== undefined) update.phone = String(phone);
    if (address !== undefined && typeof address === "object") update.address = address;
    const user = await userModel.findByIdAndUpdate(req.userId, update, { new: true });
    res.json({ success: true, message: "Profile updated", data: publicUser(user) });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

const changePassword = async (req, res) => {
  try {
    const { currentPassword = "", newPassword = "" } = req.body;
    const user = await userModel.findById(req.userId);
    if (!user || !(await bcrypt.compare(currentPassword, user.password)))
      return res.json({ success: false, message: "Current password is incorrect" });
    if (newPassword.length < 8)
      return res.json({ success: false, message: "New password must be at least 8 characters" });
    const salt = await bcrypt.genSalt(Number(process.env.SALT) || 10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();
    res.json({ success: true, message: "Password changed" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

const toggleFavorite = async (req, res) => {
  try {
    const { itemId } = req.body;
    if (!(await foodModel.exists({ _id: itemId }))) return res.json({ success: false, message: "Food not found" });
    const user = await userModel.findById(req.userId).select("favorites");
    const has = user.favorites.includes(itemId);
    user.favorites = has ? user.favorites.filter((f) => f !== itemId) : [...user.favorites, itemId];
    await user.save();
    res.json({
      success: true,
      message: has ? "Removed from favourites" : "Added to favourites",
      favorites: user.favorites,
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

export { loginUser, registerUser, getProfile, updateProfile, changePassword, toggleFavorite };
