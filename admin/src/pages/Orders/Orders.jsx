import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";
import EmptyState from "../../components/EmptyState/EmptyState";
import Icon from "../../components/Icon/Icon";
import Switch from "../../components/Switch/Switch";
import { useStore } from "../../context/store";
import { toastError } from "../../utils/format";
import OrderCard from "./OrderCard";
import "./Orders.css";

const REFRESH_MS = 30_000;

const matches = (order, q) => {
  if (!q) return true;
  const a = order.address || {};
  const haystack = [order._id, `${a.firstName} ${a.lastName}`, a.phone, a.email].join(" ").toLowerCase();
  return haystack.includes(q.replace(/^#/, ""));
};

const Orders = () => {
  const { api, config } = useStore();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState("All");
  const [query, setQuery] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const knownIds = useRef(null);

  const load = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setRefreshing(true);
      try {
        const { data } = await api.get("/api/order/list", { params: { status: "All" } });
        const list = data.data || [];
        // Announce orders that arrived since the previous fetch.
        if (knownIds.current) {
          const fresh = list.filter((o) => !knownIds.current.has(o._id)).length;
          if (fresh) toast.info(`${fresh} new order${fresh > 1 ? "s" : ""} received`, { icon: "🛎️" });
        }
        knownIds.current = new Set(list.map((o) => o._id));
        setOrders(list);
        setLastUpdated(new Date());
      } catch (err) {
        if (!silent) toastError(err, "Could not load orders");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [api]
  );

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(() => {
      if (!document.hidden) load({ silent: true });
    }, REFRESH_MS);
    return () => clearInterval(id);
  }, [autoRefresh, load]);

  const counts = useMemo(() => {
    const c = { All: orders.length };
    orders.forEach((o) => (c[o.status] = (c[o.status] || 0) + 1));
    return c;
  }, [orders]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => (tab === "All" || o.status === tab) && matches(o, q));
  }, [orders, tab, query]);

  const changeStatus = async (order, status) => {
    try {
      const { data } = await api.post("/api/order/status", { orderId: order._id, status });
      setOrders((list) => list.map((o) => (o._id === order._id ? data.data || { ...o, status } : o)));
      toast.success(`Order marked as “${status}”`);
    } catch (err) {
      toastError(err, "Could not update status");
    }
  };

  return (
    <div className="admin-page">
      <div className="page-head">
        <div>
          <h2>Orders</h2>
          <p>
            {orders.length} total ·{" "}
            {lastUpdated ? `updated ${lastUpdated.toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" })}` : "loading…"}
          </p>
        </div>
        <div className="page-actions">
          <Switch checked={autoRefresh} onChange={setAutoRefresh} label="Auto-refresh" hint="Every 30 seconds" />
          <button className="btn btn-outline btn-sm" onClick={() => load()} disabled={refreshing}>
            <Icon name="refresh" size={16} className={refreshing ? "spin" : ""} /> Refresh
          </button>
        </div>
      </div>

      <div className="orders-filters">
        <div className="chip-row" role="tablist" aria-label="Filter by status">
          {["All", ...config.orderStatuses].map((s) => (
            <button key={s} role="tab" aria-selected={tab === s} className={`chip ${tab === s ? "active" : ""}`} onClick={() => setTab(s)}>
              {s}
              <span className="count">{counts[s] || 0}</span>
            </button>
          ))}
        </div>
        <div className="search-box">
          <Icon name="search" size={18} />
          <input
            className="input"
            type="search"
            placeholder="Search by order ID, name or phone…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search orders"
          />
        </div>
      </div>

      {loading ? (
        <div className="orders-list">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton" style={{ height: 260, borderRadius: 16 }} />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="card">
          <EmptyState icon={orders.length ? "search" : "package"} title={orders.length ? "No matching orders" : "No orders yet"}>
            {orders.length
              ? "Try another status or search term."
              : "When customers place orders they will show up here automatically."}
          </EmptyState>
        </div>
      ) : (
        <div className="orders-list">
          {visible.map((o) => (
            <OrderCard key={o._id} order={o} statuses={config.orderStatuses} onStatusChange={changeStatus} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
