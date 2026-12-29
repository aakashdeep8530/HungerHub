import fs from "fs";
import foodModel from "../models/foodModel.js";
import reviewModel from "../models/reviewModel.js";

const toBool = (v) => v === true || v === "true" || v === "on" || v === "1";

// add food item (admin)
const addFood = async (req, res) => {
  try {
    if (!req.file) return res.json({ success: false, message: "Please upload an image" });
    const food = new foodModel({
      name: req.body.name,
      description: req.body.description,
      price: Number(req.body.price),
      category: req.body.category,
      image: req.file.filename,
      isVeg: toBool(req.body.isVeg),
      isBestseller: toBool(req.body.isBestseller),
      isAvailable: req.body.isAvailable === undefined ? true : toBool(req.body.isAvailable),
    });
    await food.save();
    res.json({ success: true, message: "Food Added", data: food });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error adding food" });
  }
};

// all foods (public)
const listFood = async (req, res) => {
  try {
    const foods = await foodModel.find({}).sort({ createdAt: 1 });
    res.json({ success: true, data: foods });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

// single food with its reviews (public)
const getFood = async (req, res) => {
  try {
    const food = await foodModel.findById(req.params.id);
    if (!food) return res.status(404).json({ success: false, message: "Food not found" });
    const reviews = await reviewModel.find({ foodId: food._id }).sort({ createdAt: -1 }).limit(50);
    res.json({ success: true, data: food, reviews });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

// update food item (admin). Accepts multipart (optional new image) or JSON.
const updateFood = async (req, res) => {
  try {
    const food = await foodModel.findById(req.body.id);
    if (!food) return res.json({ success: false, message: "Food not found" });

    const { name, description, price, category } = req.body;
    if (name !== undefined) food.name = name;
    if (description !== undefined) food.description = description;
    if (price !== undefined) food.price = Number(price);
    if (category !== undefined) food.category = category;
    for (const flag of ["isVeg", "isBestseller", "isAvailable"]) {
      if (req.body[flag] !== undefined) food[flag] = toBool(req.body[flag]);
    }
    if (req.file) {
      fs.unlink(`uploads/${food.image}`, () => {});
      food.image = req.file.filename;
    }
    await food.save();
    res.json({ success: true, message: "Food Updated", data: food });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error updating food" });
  }
};

// remove food item (admin)
const removeFood = async (req, res) => {
  try {
    const food = await foodModel.findById(req.body.id);
    if (!food) return res.json({ success: false, message: "Food not found" });
    fs.unlink(`uploads/${food.image}`, () => {});
    await foodModel.findByIdAndDelete(req.body.id);
    await reviewModel.deleteMany({ foodId: food._id });
    res.json({ success: true, message: "Food Removed" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

export { addFood, listFood, getFood, updateFood, removeFood };
