// Central place for pricing / business rules shared by the API.
export const DELIVERY_FEE = Number(process.env.DELIVERY_FEE ?? 40);
export const FREE_DELIVERY_THRESHOLD = Number(process.env.FREE_DELIVERY_THRESHOLD ?? 499);
export const CURRENCY = process.env.CURRENCY || "inr";

// Formats an amount in Indian rupees, e.g. 1249 -> "₹1,249", 12.5 -> "₹12.50".
export const formatINR = (n) =>
  "₹" +
  Number(n || 0).toLocaleString("en-IN", {
    minimumFractionDigits: Number.isInteger(Number(n)) ? 0 : 2,
    maximumFractionDigits: 2,
  });

export const CATEGORIES = [
  "Salad",
  "Rolls",
  "Deserts",
  "Sandwich",
  "Cake",
  "Pure Veg",
  "Pasta",
  "Noodles",
];

export const ORDER_STATUSES = [
  "Order Placed",
  "Food Processing",
  "Out for delivery",
  "Delivered",
  "Cancelled",
];

// Statuses in which the customer may still cancel their order.
export const CANCELLABLE_STATUSES = ["Order Placed", "Food Processing"];
