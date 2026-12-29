import jwt from "jsonwebtoken";
import userModel from "../models/userModel.js";

const readToken = (req) => {
  if (req.headers.token) return req.headers.token;
  const auth = req.headers.authorization || "";
  return auth.startsWith("Bearer ") ? auth.slice(7) : null;
};

// Requires a valid JWT. Exposes the user id as req.userId
// (and req.body.userId for backwards compatibility).
const authMiddleware = async (req, res, next) => {
  const token = readToken(req);
  if (!token) {
    return res.status(401).json({ success: false, message: "Not Authorized. Please login again" });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    req.body = req.body || {};
    req.body.userId = decoded.id;
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: "Session expired. Please login again" });
  }
};

// Like authMiddleware but never rejects: sets req.userId when a valid token is present.
export const optionalAuth = (req, res, next) => {
  const token = readToken(req);
  if (token) {
    try {
      req.userId = jwt.verify(token, process.env.JWT_SECRET).id;
    } catch {
      /* ignore invalid token for optional routes */
    }
  }
  next();
};

// Must run after authMiddleware.
export const adminOnly = async (req, res, next) => {
  try {
    const user = await userModel.findById(req.userId).select("role");
    if (!user || user.role !== "admin") {
      return res.status(403).json({ success: false, message: "You are not an admin" });
    }
    next();
  } catch (error) {
    next(error);
  }
};

export default authMiddleware;
