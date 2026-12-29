import express from "express";
import authMiddleware, { adminOnly } from "../middleware/auth.js";
import { dashboardStats } from "../controllers/statsController.js";

const statsRouter = express.Router();

statsRouter.get("/dashboard", authMiddleware, adminOnly, dashboardStats);

export default statsRouter;
