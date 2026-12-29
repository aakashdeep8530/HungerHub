import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import foodModel from "../models/foodModel.js";

// Admin dashboard numbers.
const dashboardStats = async (req, res) => {
  try {
    const confirmed = { $or: [{ paymentMethod: "cod" }, { payment: true }] };
    const revenueMatch = { ...confirmed, status: { $ne: "Cancelled" } };

    const since = new Date();
    since.setUTCHours(0, 0, 0, 0);
    since.setUTCDate(since.getUTCDate() - 6);

    const [totals, byStatus, daily, topItems, recentOrders, users, foods] = await Promise.all([
      orderModel.aggregate([
        { $match: revenueMatch },
        { $group: { _id: null, revenue: { $sum: "$amount" }, orders: { $sum: 1 } } },
      ]),
      orderModel.aggregate([{ $match: confirmed }, { $group: { _id: "$status", count: { $sum: 1 } } }]),
      orderModel.aggregate([
        { $match: { ...revenueMatch, createdAt: { $gte: since } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            revenue: { $sum: "$amount" },
            orders: { $sum: 1 },
          },
        },
      ]),
      orderModel.aggregate([
        { $match: revenueMatch },
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.name",
            quantity: { $sum: "$items.quantity" },
            revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
            image: { $first: "$items.image" },
          },
        },
        { $sort: { quantity: -1 } },
        { $limit: 5 },
      ]),
      orderModel.find(confirmed).sort({ createdAt: -1 }).limit(6),
      userModel.countDocuments({ role: { $ne: "admin" } }),
      foodModel.countDocuments({}),
    ]);

    const dailyMap = new Map(daily.map((d) => [d._id, d]));
    const last7Days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(since);
      d.setUTCDate(since.getUTCDate() + i);
      const key = d.toISOString().slice(0, 10);
      const hit = dailyMap.get(key);
      last7Days.push({ date: key, revenue: hit ? Math.round(hit.revenue * 100) / 100 : 0, orders: hit ? hit.orders : 0 });
    }

    res.json({
      success: true,
      data: {
        revenue: Math.round((totals[0]?.revenue || 0) * 100) / 100,
        orders: totals[0]?.orders || 0,
        customers: users,
        foods,
        ordersByStatus: Object.fromEntries(byStatus.map((s) => [s._id, s.count])),
        last7Days,
        topItems: topItems.map((t) => ({ name: t._id, quantity: t.quantity, revenue: t.revenue, image: t.image })),
        recentOrders,
      },
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error loading stats" });
  }
};

export { dashboardStats };
