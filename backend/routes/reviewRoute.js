import express from "express";
import authMiddleware from "../middleware/auth.js";
import { addReview, listReviews } from "../controllers/reviewController.js";

const reviewRouter = express.Router();

reviewRouter.post("/add", authMiddleware, addReview);
reviewRouter.get("/:foodId", listReviews);

export default reviewRouter;
