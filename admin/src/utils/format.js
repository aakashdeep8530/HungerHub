import { toast } from "react-toastify";
import { url } from "../assets/assets";

// All amounts are Indian rupees: 1249 -> "₹1,249", 12.5 -> "₹12.50".
const wholeFmt = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const paiseFmt = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2 });
const compactFmt = new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 });

export const money = (n) => {
  const v = Math.round((Number(n) || 0) * 100) / 100;
  return (Number.isInteger(v) ? wholeFmt : paiseFmt).format(v);
};
export const compact = (n) => compactFmt.format(Number(n) || 0);

export const imageUrl = (image) => (image ? `${url}/images/${image}` : "");

export const shortId = (id = "") => `#${String(id).slice(-6).toUpperCase()}`;

export const formatDate = (value, opts = {}) =>
  value
    ? new Date(value).toLocaleString("en-IN", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        ...opts,
      })
    : "—";

export const formatDay = (value) =>
  value ? new Date(value).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" }) : "—";

export const timeAgo = (value) => {
  if (!value) return "";
  const s = Math.round((Date.now() - new Date(value).getTime()) / 1000);
  if (s < 45) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  if (d < 30) return `${d}d ago`;
  return formatDay(value);
};

// Pull a human readable message out of an axios error / API response.
export const errorMessage = (err, fallback = "Something went wrong") =>
  err?.response?.data?.message || err?.message || fallback;

// Error toast for failed API calls. Silent when the session just ended
// (the context already told the user and is redirecting to login).
export const toastError = (err, fallback) => {
  if (err?.sessionEnded) return;
  toast.error(errorMessage(err, fallback));
};
