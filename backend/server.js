import "dotenv/config";
import express from "express";
import cors from "cors";
import fs from "fs";
import { connectDB } from "./config/db.js";
import foodRouter from "./routes/foodRoute.js";
import userRouter from "./routes/userRoute.js";
import cartRouter from "./routes/cartRoute.js";
import orderRouter from "./routes/orderRoute.js";
import reviewRouter from "./routes/reviewRoute.js";
import couponRouter from "./routes/couponRoute.js";
import statsRouter from "./routes/statsRoute.js";
import { stripeEnabled } from "./controllers/orderController.js";
import {
  CATEGORIES,
  CURRENCY,
  DELIVERY_FEE,
  FREE_DELIVERY_THRESHOLD,
  ORDER_STATUSES,
} from "./config/constants.js";

// app config
const app = express();
app.disable("x-powered-by");
const port = process.env.PORT || 4000;

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is not set. Copy .env.example to .env and fill it in.");
  process.exit(1);
}
fs.mkdirSync("uploads", { recursive: true });

// middlewares
app.use(express.json({ limit: "1mb" }));
// only the customer website and admin panel may call the API from a browser
const allowedOrigins = [
  process.env.FRONTEND_URL || "http://localhost:5173",
  process.env.ADMIN_URL || "http://localhost:5174",
].map((url) => url.replace(/\/$/, ""));
app.use(cors({ origin: allowedOrigins }));

// DB connection
connectDB();

// api endpoints
app.use("/api/food", foodRouter);
app.use("/images", express.static("uploads"));
// sample-menu photos ship inside the image, outside the uploads volume
app.use("/images", express.static("seed-images"));
app.use("/api/user", userRouter);
app.use("/api/cart", cartRouter);
app.use("/api/order", orderRouter);
app.use("/api/review", reviewRouter);
app.use("/api/coupon", couponRouter);
app.use("/api/stats", statsRouter);

// public settings the frontends need
app.get("/api/config", (req, res) => {
  res.json({
    success: true,
    data: {
      deliveryFee: DELIVERY_FEE,
      freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
      currency: CURRENCY,
      categories: CATEGORIES,
      orderStatuses: ORDER_STATUSES,
      stripeEnabled: stripeEnabled(),
    },
  });
});

app.get("/", (req, res) => {
  res.send("API Working");
});

app.use("/api", (req, res) => {
  res.status(404).json({ success: false, message: "Not found" });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ success: false, message: "Server error" });
});

app.listen(port, () => {
  console.log(`Server Started on port: ${port}`);
});
