import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import EmptyState from "../../components/EmptyState/EmptyState";
import Icon from "../../components/Icon/Icon";
import { PaymentBadge, StatusBadge } from "../../components/StatusBadge/StatusBadge";
import { useStore } from "../../context/store";
import { statusMeta } from "../../utils/constants";
import { toastError, imageUrl, money, shortId, timeAgo } from "../../utils/format";
import RevenueChart from "./RevenueChart";
import "./Dashboard.css";

const StatCard = ({ icon, label, value, hint, tone }) => (
  <div className="card stat-card">
    <span className={`stat-icon tone-${tone}`}>
      <Icon name={icon} size={22} />
    </span>
    <div className="stack">
      <span className="stat-label">{label}</span>
      <strong className="stat-value">{value}</strong>
      {hint && <span className="stat-hint">{hint}</span>}
    </div>
  </div>
);

const DashboardSkeleton = () => (
  <div className="admin-page">
    <div className="stat-grid">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="skeleton" style={{ height: 104, borderRadius: 16 }} />
      ))}
    </div>
    <div className="dash-grid">
      <div className="skeleton" style={{ height: 340, borderRadius: 16 }} />
      <div className="skeleton" style={{ height: 340, borderRadius: 16 }} />
    </div>
    <div className="skeleton" style={{ height: 280, borderRadius: 16 }} />
  </div>
);

const StatusBreakdown = ({ byStatus, statuses }) => {
  const total = Object.values(byStatus).reduce((a, b) => a + b, 0);
  return (
    <div className="status-list">
      {statuses.map((s) => {
        const count = byStatus[s] || 0;
        const pct = total ? Math.round((count / total) * 100) : 0;
        return (
          <div key={s} className="status-row">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <span className="row" style={{ gap: 8 }}>
                <span className="status-dot" style={{ background: statusMeta(s).color }} />
                {s}
              </span>
              <span className="text-3 small">
                <strong style={{ color: "var(--text)" }}>{count}</strong> · {pct}%
              </span>
            </div>
            <div className="status-track">
              <span style={{ width: `${pct}%`, background: statusMeta(s).color }} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const TopItems = ({ items }) =>
  items.length === 0 ? (
    <p className="muted small">No sales yet — top sellers will show up here.</p>
  ) : (
    <ol className="top-items">
      {items.map((item, i) => (
        <li key={item.name}>
          <span className="top-rank">{i + 1}</span>
          <img className="thumb" src={imageUrl(item.image)} alt="" loading="lazy" />
          <div className="stack">
            <strong className="truncate">{item.name}</strong>
            <span className="text-3 small">{item.quantity} sold</span>
          </div>
          <strong className="top-revenue">{money(item.revenue)}</strong>
        </li>
      ))}
    </ol>
  );

const RecentOrders = ({ orders }) => (
  <div className="table-wrap">
    <table className="data-table">
      <thead>
        <tr>
          <th>Order</th>
          <th>Customer</th>
          <th>Items</th>
          <th>Payment</th>
          <th>Status</th>
          <th className="num">Amount</th>
        </tr>
      </thead>
      <tbody>
        {orders.map((o) => (
          <tr key={o._id}>
            <td className="cell-main">
              <div className="stack">
                <strong className="mono">{shortId(o._id)}</strong>
                <span className="text-3 small">{timeAgo(o.createdAt)}</span>
              </div>
            </td>
            <td data-label="Customer">
              {o.address?.firstName} {o.address?.lastName}
            </td>
            <td data-label="Items">{o.items.reduce((n, it) => n + it.quantity, 0)}</td>
            <td data-label="Payment">
              <PaymentBadge order={o} />
            </td>
            <td data-label="Status">
              <StatusBadge status={o.status} />
            </td>
            <td data-label="Amount" className="num text-strong">
              {money(o.amount)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const Dashboard = () => {
  const { api, config } = useStore();
  const [stats, setStats] = useState(null);
  const [refreshing, setRefreshing] = useState(true);

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const { data } = await api.get("/api/stats/dashboard");
      setStats(data.data);
    } catch (err) {
      toastError(err, "Could not load dashboard");
    } finally {
      setRefreshing(false);
    }
  }, [api]);

  useEffect(() => {
    load();
  }, [load]);

  if (!stats) return refreshing ? <DashboardSkeleton /> : <EmptyState icon="chart" title="No data yet" action={<button className="btn btn-primary" onClick={load}>Try again</button>} />;

  const week = stats.last7Days || [];
  const weekRevenue = week.reduce((a, d) => a + d.revenue, 0);
  const weekOrders = week.reduce((a, d) => a + d.orders, 0);
  const avgOrder = stats.orders ? stats.revenue / stats.orders : 0;
  const pending = (stats.ordersByStatus?.["Order Placed"] || 0) + (stats.ordersByStatus?.["Food Processing"] || 0);

  return (
    <div className="admin-page">
      <div className="page-head">
        <div>
          <h2>Good to see you 👋</h2>
          <p>Here&apos;s what&apos;s happening in your restaurant.</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-outline btn-sm" onClick={load} disabled={refreshing}>
            <Icon name="refresh" size={16} className={refreshing ? "spin" : ""} /> Refresh
          </button>
          <Link to="/add" className="btn btn-primary btn-sm">
            <Icon name="plus" size={16} /> Add item
          </Link>
        </div>
      </div>

      <div className="stat-grid">
        <StatCard icon="dollar" tone="brand" label="Total revenue" value={money(stats.revenue)} hint={`Avg. order ${money(avgOrder)}`} />
        <StatCard icon="package" tone="info" label="Orders" value={stats.orders} hint={`${pending} awaiting action`} />
        <StatCard icon="users" tone="success" label="Customers" value={stats.customers} hint="Registered accounts" />
        <StatCard icon="grid" tone="warning" label="Menu items" value={stats.foods} hint="Dishes on the menu" />
      </div>

      <div className="dash-grid">
        <div className="card card-pad">
          <div className="card-head">
            <div>
              <h3>Revenue · last 7 days</h3>
              <span className="muted">
                {money(weekRevenue)} from {weekOrders} order{weekOrders === 1 ? "" : "s"}
              </span>
            </div>
            <span className="badge badge-brand">
              <Icon name="trendUp" size={13} /> Weekly
            </span>
          </div>
          <RevenueChart days={week} />
        </div>

        <div className="card card-pad">
          <div className="card-head">
            <h3>Orders by status</h3>
            <Link to="/orders" className="link">
              Manage <Icon name="chevronRight" size={14} />
            </Link>
          </div>
          <StatusBreakdown byStatus={stats.ordersByStatus || {}} statuses={config.orderStatuses} />
        </div>
      </div>

      <div className="dash-grid">
        <div className="card">
          <div className="card-head card-pad" style={{ marginBottom: 0, paddingBottom: 8 }}>
            <h3>Recent orders</h3>
            <Link to="/orders" className="link">
              View all <Icon name="chevronRight" size={14} />
            </Link>
          </div>
          {stats.recentOrders?.length ? (
            <RecentOrders orders={stats.recentOrders} />
          ) : (
            <EmptyState icon="package" title="No orders yet">
              New orders will appear here as soon as customers check out.
            </EmptyState>
          )}
        </div>

        <div className="card card-pad">
          <div className="card-head">
            <h3>Top sellers</h3>
            <Link to="/list" className="link">
              Menu <Icon name="chevronRight" size={14} />
            </Link>
          </div>
          <TopItems items={stats.topItems || []} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
