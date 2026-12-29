import express from "express";
import authMiddleware, { adminOnly } from "../middleware/auth.js";
import {
  cancelOrder,
  listOrders,
  placeOrder,
  quote,
  updateStatus,
  userOrders,
  verifyOrder,
} from "../controllers/orderController.js";

const orderRouter = express.Router();

orderRouter.post("/place", authMiddleware, placeOrder);
orderRouter.post("/quote", quote);
orderRouter.post("/verify", verifyOrder);
orderRouter.post("/userorders", authMiddleware, userOrders);
orderRouter.post("/cancel", authMiddleware, cancelOrder);
orderRouter.post("/status", authMiddleware, adminOnly, updateStatus);
orderRouter.get("/list", authMiddleware, adminOnly, listOrders);

export default orderRouter;
