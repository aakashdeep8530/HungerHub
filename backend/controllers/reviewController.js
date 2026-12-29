import mongoose from "mongoose";
import foodModel from "../models/foodModel.js";
import reviewModel from "../models/reviewModel.js";
import userModel from "../models/userModel.js";

const recomputeRating = async (foodId) => {
  const [agg] = await reviewModel.aggregate([
    { $match: { foodId: new mongoose.Types.ObjectId(foodId) } },
    { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  await foodModel.findByIdAndUpdate(foodId, {
    rating: agg ? Math.round(agg.avg * 10) / 10 : 0,
    numReviews: agg ? agg.count : 0,
  });
};

// add or update the logged in user's review of a dish
const addReview = async (req, res) => {
  try {
    const { foodId, comment } = req.body;
    const rating = Number(req.body.rating);
    if (!mongoose.isValidObjectId(foodId) || !(await foodModel.exists({ _id: foodId })))
      return res.json({ success: false, message: "Food not found" });
    if (!Number.isInteger(rating) || rating < 1 || rating > 5)
      return res.json({ success: false, message: "Rating must be between 1 and 5" });

    const user = await userModel.findById(req.userId).select("name");
    if (!user) return res.json({ success: false, message: "User not found" });

    await reviewModel.findOneAndUpdate(
      { foodId, userId: req.userId },
      { rating, comment: String(comment || "").slice(0, 500), userName: user.name },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    await recomputeRating(foodId);
    const food = await foodModel.findById(foodId);
    res.json({ success: true, message: "Thanks for your review!", data: food });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error saving review" });
  }
};

const listReviews = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.foodId))
      return res.json({ success: false, message: "Food not found" });
    const reviews = await reviewModel.find({ foodId: req.params.foodId }).sort({ createdAt: -1 }).limit(50);
    res.json({ success: true, data: reviews });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

export { addReview, listReviews };
