import { useState } from "react";
import Icon from "../../components/Icon/Icon";
import { PaymentBadge } from "../../components/StatusBadge/StatusBadge";
import { statusMeta } from "../../utils/constants";
import { formatDate, imageUrl, money, shortId, timeAgo } from "../../utils/format";

const FLOW = ["Order Placed", "Food Processing", "Out for delivery", "Delivered"];

const Timeline = ({ order }) => {
  const history = order.statusHistory || [];
  const timeFor = (s) => [...history].reverse().find((h) => h.status === s)?.at;

  if (order.status === "Cancelled") {
    const at = timeFor("Cancelled");
    return (
      <div className="order-cancelled">
        <Icon name="x" size={16} /> Cancelled{at ? ` · ${formatDate(at)}` : ""}
      </div>
    );
  }

  const current = FLOW.indexOf(order.status);
  return (
    <ol className="order-steps">
      {FLOW.map((s, i) => {
        const at = timeFor(s);
        const state = i < current ? "done" : i === current ? "current" : "todo";
        return (
          <li key={s} className={`step-${state}`}>
            <span className="step-dot">{state === "done" ? <Icon name="check" size={12} strokeWidth={3} /> : null}</span>
            <span className="step-text">
              <span>{s}</span>
              {at && state !== "todo" && <small>{formatDate(at, { year: undefined })}</small>}
            </span>
          </li>
        );
      })}
    </ol>
  );
};

const OrderCard = ({ order, statuses, onStatusChange }) => {
  const [saving, setSaving] = useState(false);
  const a = order.address || {};
  const itemCount = order.items.reduce((n, it) => n + it.quantity, 0);
  const subtotal = order.subtotal ?? order.items.reduce((n, it) => n + it.price * it.quantity, 0);
  const meta = statusMeta(order.status);

  const change = async (e) => {
    setSaving(true);
    await onStatusChange(order, e.target.value);
    setSaving(false);
  };

  return (
    <article className="card order-card">
      <header className="order-head">
        <div className="row">
          <span className={`order-icon tone-${meta.tone}`}>
            <Icon name={meta.icon} size={20} />
          </span>
          <div className="stack">
            <strong className="mono">Order {shortId(order._id)}</strong>
            <span className="text-3 small" title={formatDate(order.createdAt)}>
              {formatDate(order.createdAt)} · {timeAgo(order.createdAt)}
            </span>
          </div>
        </div>
        <div className="order-head-actions">
          <PaymentBadge order={order} />
          <div className={`status-select tone-${meta.tone}`}>
            <select className="select" value={order.status} onChange={change} disabled={saving} aria-label="Order status">
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            {saving && <span className="spinner" />}
          </div>
        </div>
      </header>

      <div className="order-body">
        <section>
          <h4>
            <Icon name="bag" size={15} /> Items · {itemCount}
          </h4>
          <ul className="order-items">
            {order.items.map((it, i) => (
              <li key={it._id || i}>
                <img className="thumb thumb-sm" src={imageUrl(it.image)} alt="" loading="lazy" />
                <span className="truncate">
                  {it.name} <span className="text-3">× {it.quantity}</span>
                </span>
                <span className="order-price">{money(it.price * it.quantity)}</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h4>
            <Icon name="user" size={15} /> Customer
          </h4>
          <div className="order-customer">
            <strong>
              {a.firstName} {a.lastName}
            </strong>
            {a.phone && (
              <a href={`tel:${a.phone}`} className="row">
                <Icon name="phone" size={14} /> {a.phone}
              </a>
            )}
            {a.email && (
              <a href={`mailto:${a.email}`} className="row truncate">
                <Icon name="mail" size={14} /> {a.email}
              </a>
            )}
            <span className="row" style={{ alignItems: "flex-start" }}>
              <Icon name="mapPin" size={14} style={{ marginTop: 4, flexShrink: 0 }} />
              <span>
                {[a.street, a.city, a.state, a.zipcode, a.country].filter(Boolean).join(", ")}
              </span>
            </span>
          </div>
        </section>

        <section>
          <h4>
            <Icon name="receipt" size={15} /> Summary
          </h4>
          <dl className="order-summary">
            <div>
              <dt>Subtotal</dt>
              <dd>{money(subtotal)}</dd>
            </div>
            <div>
              <dt>Delivery</dt>
              <dd>{order.deliveryFee ? money(order.deliveryFee) : "Free"}</dd>
            </div>
            {order.discount > 0 && (
              <div className="order-discount">
                <dt>
                  Discount {order.couponCode && <span className="badge badge-success mono">{order.couponCode}</span>}
                </dt>
                <dd>−{money(order.discount)}</dd>
              </div>
            )}
            <div className="order-total">
              <dt>Total</dt>
              <dd>{money(order.amount)}</dd>
            </div>
            <div>
              <dt>Payment</dt>
              <dd>{order.paymentMethod === "cod" ? "Cash on delivery" : "Card (Stripe)"}</dd>
            </div>
          </dl>
        </section>
      </div>

      <footer className="order-foot">
        <Timeline order={order} />
      </footer>
    </article>
  );
};

export default OrderCard;
