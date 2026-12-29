// Fallbacks used until /api/config responds (and if it ever fails).
export const DEFAULT_CATEGORIES = ["Salad", "Rolls", "Deserts", "Sandwich", "Cake", "Pure Veg", "Pasta", "Noodles"];

export const DEFAULT_ORDER_STATUSES = ["Order Placed", "Food Processing", "Out for delivery", "Delivered", "Cancelled"];

// Visual treatment for each order status.
export const STATUS_META = {
  "Order Placed": { tone: "info", icon: "receipt", color: "var(--info)" },
  "Food Processing": { tone: "warning", icon: "fire", color: "var(--warning)" },
  "Out for delivery": { tone: "brand", icon: "truck", color: "var(--brand)" },
  Delivered: { tone: "success", icon: "check", color: "var(--success)" },
  Cancelled: { tone: "danger", icon: "x", color: "var(--danger)" },
};

export const statusMeta = (status) => STATUS_META[status] || { tone: "", icon: "clock", color: "var(--text-3)" };
