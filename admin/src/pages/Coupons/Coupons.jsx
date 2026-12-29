import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import EmptyState from "../../components/EmptyState/EmptyState";
import Icon from "../../components/Icon/Icon";
import ConfirmDialog from "../../components/Modal/ConfirmDialog";
import Modal from "../../components/Modal/Modal";
import Switch from "../../components/Switch/Switch";
import { useStore } from "../../context/store";
import { toastError, formatDay, money } from "../../utils/format";
import CouponForm from "./CouponForm";
import "./Coupons.css";

const couponState = (c) => {
  if (c.expiresAt && new Date(c.expiresAt) < new Date()) return { key: "expired", label: "Expired", tone: "danger" };
  if (c.usageLimit > 0 && c.usedCount >= c.usageLimit) return { key: "usedup", label: "Used up", tone: "warning" };
  if (!c.isActive) return { key: "inactive", label: "Inactive", tone: "" };
  return { key: "active", label: "Active", tone: "success" };
};

const FILTERS = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "inactive", label: "Inactive" },
  { key: "expired", label: "Expired" },
];

const CouponCard = ({ coupon, onToggle, onDelete, busy }) => {
  const state = couponState(coupon);
  const pct = coupon.usageLimit ? Math.min(100, Math.round((coupon.usedCount / coupon.usageLimit) * 100)) : 0;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(coupon.code);
      toast.success(`Copied ${coupon.code}`);
    } catch {
      toast.error("Could not copy to clipboard");
    }
  };

  return (
    <article className={`card coupon-card ${state.key !== "active" ? "is-muted" : ""}`}>
      <div className="coupon-top">
        <div className="coupon-value">
          <strong>{coupon.discountType === "percent" ? `${coupon.value}%` : money(coupon.value)}</strong>
          <span>OFF</span>
        </div>
        <div className="stack" style={{ flex: 1 }}>
          <button className="coupon-code mono" onClick={copy} title="Copy code">
            {coupon.code} <Icon name="copy" size={14} />
          </button>
          <span className="text-3 small coupon-desc">{coupon.description || "No description"}</span>
        </div>
        <span className={`badge ${state.tone ? `badge-${state.tone}` : ""}`}>{state.label}</span>
      </div>

      <div className="coupon-perf" aria-hidden="true" />

      <dl className="coupon-meta">
        <div>
          <dt>Min. order</dt>
          <dd>{coupon.minOrder ? money(coupon.minOrder) : "None"}</dd>
        </div>
        <div>
          <dt>Max discount</dt>
          <dd>{coupon.discountType !== "percent" ? "—" : coupon.maxDiscount ? money(coupon.maxDiscount) : "No cap"}</dd>
        </div>
        <div>
          <dt>Expires</dt>
          <dd>{coupon.expiresAt ? formatDay(coupon.expiresAt) : "Never"}</dd>
        </div>
      </dl>

      <div className="coupon-usage">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <span className="text-3 small">Redemptions</span>
          <span className="small text-strong">
            {coupon.usedCount || 0}
            {coupon.usageLimit ? ` / ${coupon.usageLimit}` : " · unlimited"}
          </span>
        </div>
        {coupon.usageLimit > 0 && (
          <div className="status-track">
            <span style={{ width: `${pct}%` }} />
          </div>
        )}
      </div>

      <div className="coupon-actions">
        <Switch checked={coupon.isActive} onChange={() => onToggle(coupon)} disabled={busy} label={coupon.isActive ? "Enabled" : "Disabled"} />
        <button className="icon-btn sm danger" onClick={() => onDelete(coupon)} aria-label={`Delete ${coupon.code}`} title="Delete">
          <Icon name="trash" size={18} />
        </button>
      </div>
    </article>
  );
};

const Coupons = () => {
  const { api } = useStore();
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [busyDelete, setBusyDelete] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/api/coupon/list");
      setCoupons(data.data || []);
    } catch (err) {
      toastError(err, "Could not load coupons");
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(() => {
    const q = query.trim().toUpperCase();
    return coupons.filter((c) => {
      const key = couponState(c).key;
      const okFilter = filter === "all" || key === filter || (filter === "inactive" && key === "usedup");
      return okFilter && (!q || c.code.includes(q) || c.description?.toUpperCase().includes(q));
    });
  }, [coupons, filter, query]);

  const activeCount = coupons.filter((c) => couponState(c).key === "active").length;
  const redemptions = coupons.reduce((n, c) => n + (c.usedCount || 0), 0);

  const create = async (payload) => {
    try {
      const { data } = await api.post("/api/coupon/create", payload);
      setCoupons((list) => [data.data, ...list]);
      toast.success(data.message || "Coupon created");
      setCreating(false);
      return true;
    } catch (err) {
      toastError(err, "Could not create coupon");
      return false;
    }
  };

  const toggle = async (coupon) => {
    setBusyId(coupon._id);
    try {
      const { data } = await api.post("/api/coupon/toggle", { id: coupon._id });
      setCoupons((list) => list.map((c) => (c._id === coupon._id ? data.data : c)));
      toast.success(data.message);
    } catch (err) {
      toastError(err, "Could not update coupon");
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    setBusyDelete(true);
    try {
      const { data } = await api.post("/api/coupon/delete", { id: deleting._id });
      setCoupons((list) => list.filter((c) => c._id !== deleting._id));
      toast.success(data.message || "Coupon deleted");
      setDeleting(null);
    } catch (err) {
      toastError(err, "Could not delete coupon");
    } finally {
      setBusyDelete(false);
    }
  };

  return (
    <div className="admin-page">
      <div className="page-head">
        <div>
          <h2>Coupons</h2>
          <p>
            {activeCount} active · {redemptions} total redemptions
          </p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setCreating(true)}>
          <Icon name="plus" size={16} /> New coupon
        </button>
      </div>

      <div className="toolbar">
        <div className="chip-row">
          {FILTERS.map((f) => (
            <button key={f.key} className={`chip ${filter === f.key ? "active" : ""}`} onClick={() => setFilter(f.key)}>
              {f.label}
            </button>
          ))}
        </div>
        <div className="search-box" style={{ marginLeft: "auto" }}>
          <Icon name="search" size={18} />
          <input className="input" type="search" placeholder="Search codes…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search coupons" />
        </div>
      </div>

      {loading ? (
        <div className="coupon-grid">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton" style={{ height: 280, borderRadius: 16 }} />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="card">
          <EmptyState
            icon="tag"
            title={coupons.length ? "No coupons match" : "No coupons yet"}
            action={
              !coupons.length && (
                <button className="btn btn-primary" onClick={() => setCreating(true)}>
                  <Icon name="plus" size={18} /> Create your first coupon
                </button>
              )
            }
          >
            {coupons.length ? "Try a different filter or search." : "Promo codes help bring customers back. Create one in seconds."}
          </EmptyState>
        </div>
      ) : (
        <div className="coupon-grid">
          {visible.map((c) => (
            <CouponCard key={c._id} coupon={c} onToggle={toggle} onDelete={setDeleting} busy={busyId === c._id} />
          ))}
        </div>
      )}

      <Modal open={creating} title="New coupon" subtitle="Customers enter this code at checkout." onClose={() => setCreating(false)}>
        <CouponForm onSubmit={create} onCancel={() => setCreating(false)} />
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete coupon?"
        message={
          <>
            The code <strong className="mono">{deleting?.code}</strong> will stop working immediately. This can&apos;t be undone.
          </>
        }
        confirmLabel="Delete"
        busy={busyDelete}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
};

export default Coupons;
