import express from "express";
import authMiddleware, { adminOnly } from "../middleware/auth.js";
import {
  createCoupon,
  deleteCoupon,
  listCoupons,
  publicCoupons,
  toggleCoupon,
  validateCoupon,
} from "../controllers/couponController.js";

const couponRouter = express.Router();

couponRouter.post("/validate", validateCoupon);
couponRouter.get("/public", publicCoupons);
couponRouter.get("/list", authMiddleware, adminOnly, listCoupons);
couponRouter.post("/create", authMiddleware, adminOnly, createCoupon);
couponRouter.post("/toggle", authMiddleware, adminOnly, toggleCoupon);
couponRouter.post("/delete", authMiddleware, adminOnly, deleteCoupon);

export default couponRouter;
