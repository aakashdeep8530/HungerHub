import express from "express";
import {
  changePassword,
  getProfile,
  loginUser,
  registerUser,
  toggleFavorite,
  updateProfile,
} from "../controllers/userController.js";
import authMiddleware from "../middleware/auth.js";

const userRouter = express.Router();

userRouter.post("/register", registerUser);
userRouter.post("/login", loginUser);
userRouter.get("/profile", authMiddleware, getProfile);
userRouter.post("/profile", authMiddleware, updateProfile);
userRouter.post("/password", authMiddleware, changePassword);
userRouter.post("/favorite", authMiddleware, toggleFavorite);

export default userRouter;
