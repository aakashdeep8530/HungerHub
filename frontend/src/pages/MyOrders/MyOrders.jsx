import { useCallback, useContext, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import "./MyOrders.css";
import { StoreContext } from "../../context/StoreContext";
import { money } from "../../utils/money";
import Icon from "../../components/Icon/Icon";

const STEPS = [
  { key: "Order Placed", label: "Placed", icon: "check" },
  { key: "Food Processing", label: "Preparing", icon: "fire" },
  { key: "Out for delivery", label: "On the way", icon: "truck" },
  { key: "Delivered", label: "Delivered", icon: "home" },
];
const CANCELLABLE = ["Order Placed", "Food Processing"];

const statusBadge = (status) =>
  ({
    Delivered: "badge-success",
    Cancelled: "badge-danger",
    "Out for delivery": "badge-info",
  })[status] || "badge-warning";

const fmtDate = (d) =>
  new Date(d).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

const Tracker = ({ order }) => {
  const idx = STEPS.findIndex((s) => s.key === order.status);
  const when = (key) => order.statusHistory?.find((h) => h.status === key)?.at;
  return (
    <ol className="tracker">
      {STEPS.map((s, i) => {
        const state = i < idx ? "done" : i === idx ? "current" : "todo";
        const at = when(s.key) || (i === 0 ? order.createdAt || order.date : null);
        return (
          <li key={s.key} className={`tracker-step ${state}`}>
            <span className="tracker-dot">
              <Icon name={s.icon} size={14} strokeWidth={2.4} />
            </span>
            <span className="tracker-label">{s.label}</span>
            {at && i <= idx && <span className="tracker-time">{fmtDate(at)}</span>}
          </li>
        );
      })}
    </ol>
  );
};

const MyOrders = () => {
  const { api, token, url, setShowLogin, addToCart, food_list } = useContext(StoreContext);
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState("active");
  const [refreshing, setRefreshing] = useState(false);
  const [params] = useSearchParams();
  const placedId = params.get("placed");
  const navigate = useNavigate();

  const fetchOrders = useCallback(
    async (manual = false) => {
      if (manual) setRefreshing(true);
      try {
        const { data } = await api.post("/api/order/userorders", {});
        if (data.success) setOrders(data.data);
      } catch {
        if (manual) toast.error("Couldn't refresh orders");
      } finally {
        setRefreshing(false);
      }
    },
    [api]
  );

  useEffect(() => {
    if (!token) return;
    fetchOrders();
    const t = setInterval(fetchOrders, 20000); // live-ish tracking
    return () => clearInterval(t);
  }, [token, fetchOrders]);

  const cancel = async (orderId) => {
    if (!window.confirm("Cancel this order?")) return;
    const { data } = await api.post("/api/order/cancel", { orderId });
    if (data.success) {
      toast.success("Order cancelled");
      fetchOrders();
    } else toast.error(data.message);
  };

  const reorder = async (order) => {
    let added = 0;
    for (const it of order.items) {
      const food = food_list.find((f) => f._id === it._id);
      if (!food || !food.isAvailable) continue;
      for (let i = 0; i < it.quantity; i++) await addToCart(it._id, true);
      added++;
    }
    if (added) {
      toast.success("Items added to your cart");
      navigate("/cart");
    } else toast.error("These dishes are no longer available");
  };

  if (!token) {
    return (
      <div className="container page">
        <div className="empty">
          <div className="empty-icon">
            <Icon name="package" size={36} />
          </div>
          <h3>Sign in to see your orders</h3>
          <p>Track deliveries, reorder favourites and view your history.</p>
          <button className="btn btn-primary" onClick={() => setShowLogin(true)}>
            Sign in
          </button>
        </div>
      </div>
    );
  }

  const isActive = (o) => !["Delivered", "Cancelled"].includes(o.status);
  const shown = (orders || []).filter((o) => (filter === "active" ? isActive(o) : filter === "past" ? !isActive(o) : true));
  const activeCount = (orders || []).filter(isActive).length;

  return (
    <div className="container page">
      <div className="orders-head">
        <div>
          <h1 className="page-title">My orders</h1>
          <p className="page-sub">Status updates automatically every few seconds.</p>
        </div>
        <button className="btn btn-outline btn-sm" onClick={() => fetchOrders(true)} disabled={refreshing}>
          <Icon name="refresh" size={16} className={refreshing ? "spin" : ""} /> Refresh
        </button>
      </div>

      {placedId && (
        <div className="order-placed card">
          <span className="order-placed-icon">
            <Icon name="check" size={22} strokeWidth={2.6} />
          </span>
          <div>
            <strong>Thank you! Your order has been placed.</strong>
            <p className="small muted">Order #{placedId.slice(-6).toUpperCase()} — we&apos;ll keep this page updated as it moves.</p>
          </div>
        </div>
      )}

      <div className="orders-tabs">
        {[
          ["active", `Active${activeCount ? ` (${activeCount})` : ""}`],
          ["past", "Past"],
          ["all", "All"],
        ].map(([k, label]) => (
          <button key={k} className={`chip ${filter === k ? "active" : ""}`} onClick={() => setFilter(k)}>
            {label}
          </button>
        ))}
      </div>

      {orders === null ? (
        <div className="orders-list">
          {[0, 1].map((i) => (
            <div key={i} className="skeleton" style={{ height: 220, borderRadius: 16 }} />
          ))}
        </div>
      ) : shown.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">
            <Icon name="package" size={36} />
          </div>
          <h3>{filter === "active" ? "No active orders" : "No orders here yet"}</h3>
          <p>{orders.length === 0 ? "When you place an order it will show up here." : "Try another tab."}</p>
          {orders.length === 0 && (
            <Link to="/menu" className="btn btn-primary">
              Order something tasty
            </Link>
          )}
        </div>
      ) : (
        <div className="orders-list">
          {shown.map((order) => (
            <article key={order._id} className={`order card ${order._id === placedId ? "highlight" : ""}`}>
              <header className="order-top">
                <div>
                  <strong>Order #{order._id.slice(-6).toUpperCase()}</strong>
                  <span className="muted small">{fmtDate(order.createdAt || order.date)}</span>
                </div>
                <div className="order-badges">
                  <span className={`badge ${order.payment ? "badge-success" : "badge-warning"}`}>
                    {order.paymentMethod === "cod" ? (order.payment ? "Paid (cash)" : "Cash on delivery") : order.payment ? "Paid" : "Payment pending"}
                  </span>
                  <span className={`badge ${statusBadge(order.status)}`}>{order.status}</span>
                </div>
              </header>

              {order.status !== "Cancelled" && <Tracker order={order} />}

              <div className="order-items">
                {order.items.map((it, i) => (
                  <div key={i} className="order-item">
                    {it.image ? <img src={`${url}/images/${it.image}`} alt="" /> : <span className="order-item-ph"><Icon name="package" size={18} /></span>}
                    <span className="order-item-name">
                      <b>{it.quantity}×</b> {it.name}
                    </span>
                    <span>{money(it.price * it.quantity)}</span>
                  </div>
                ))}
              </div>

              <footer className="order-foot">
                <div className="order-total">
                  <span className="muted small">
                    {order.items.reduce((s, i) => s + i.quantity, 0)} items
                    {order.discount > 0 && ` · saved ${money(order.discount)}`}
                  </span>
                  <strong>{money(order.amount)}</strong>
                </div>
                <div className="order-actions">
                  {CANCELLABLE.includes(order.status) && (
                    <button className="btn btn-danger btn-sm" onClick={() => cancel(order._id)}>
                      Cancel
                    </button>
                  )}
                  <button className="btn btn-outline btn-sm" onClick={() => reorder(order)}>
                    <Icon name="refresh" size={16} /> Reorder
                  </button>
                </div>
              </footer>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
