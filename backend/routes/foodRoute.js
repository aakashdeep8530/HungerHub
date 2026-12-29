import express from "express";
import multer from "multer";
import path from "path";
import { addFood, getFood, listFood, removeFood, updateFood } from "../controllers/foodController.js";
import authMiddleware, { adminOnly } from "../middleware/auth.js";

const foodRouter = express.Router();

// Image Storage Engine
const storage = multer.diskStorage({
  destination: "uploads",
  filename: (req, file, cb) => {
    const safe = path.basename(file.originalname).replace(/[^a-zA-Z0-9._-]/g, "_");
    cb(null, `${Date.now()}${safe}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, /^image\//.test(file.mimetype)),
});

foodRouter.post("/add", authMiddleware, adminOnly, upload.single("image"), addFood);
foodRouter.post("/update", authMiddleware, adminOnly, upload.single("image"), updateFood);
foodRouter.post("/remove", authMiddleware, adminOnly, removeFood);
foodRouter.get("/list", listFood);
foodRouter.get("/:id", getFood);

export default foodRouter;
