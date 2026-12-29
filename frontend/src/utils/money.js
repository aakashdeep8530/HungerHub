// All prices are in Indian rupees. Whole amounts show no decimals: 1249 -> "₹1,249", 12.5 -> "₹12.50".
export const money = (n) => {
  const v = Math.round(Number(n || 0) * 100) / 100;
  return (
    "₹" +
    v.toLocaleString("en-IN", {
      minimumFractionDigits: Number.isInteger(v) ? 0 : 2,
      maximumFractionDigits: 2,
    })
  );
};
