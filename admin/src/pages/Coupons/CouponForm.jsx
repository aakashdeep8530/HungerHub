import { useState } from "react";
import Icon from "../../components/Icon/Icon";

const EMPTY = {
  code: "",
  description: "",
  discountType: "percent",
  value: "",
  minOrder: "",
  maxDiscount: "",
  usageLimit: "",
  expiresAt: "",
};

const randomCode = () => {
  const words = ["TASTY", "YUM", "FEAST", "SAVE", "HUNGRY", "TREAT"];
  return `${words[Math.floor(Math.random() * words.length)]}${Math.floor(10 + Math.random() * 90)}`;
};

const today = () => new Date().toISOString().slice(0, 10);

const CouponForm = ({ onSubmit, onCancel }) => {
  const [v, setV] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (key) => (e) => {
    const value = key === "code" ? e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, "") : e.target.value;
    setV((s) => ({ ...s, [key]: value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (v.code.length < 3) next.code = "Use at least 3 characters";
    const value = Number(v.value);
    if (!value || value <= 0) next.value = "Enter a value greater than 0";
    else if (v.discountType === "percent" && value > 100) next.value = "Percent must be between 1 and 100";
    setErrors(next);
    return !Object.keys(next).length;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    const ok = await onSubmit({
      code: v.code,
      description: v.description.trim(),
      discountType: v.discountType,
      value: Number(v.value),
      minOrder: Number(v.minOrder) || 0,
      maxDiscount: v.discountType === "percent" ? Number(v.maxDiscount) || 0 : 0,
      usageLimit: Number(v.usageLimit) || 0,
      // expire at the end of the chosen local day
      expiresAt: v.expiresAt ? new Date(`${v.expiresAt}T23:59:59`).toISOString() : null,
    });
    setSaving(false);
    if (ok) setV(EMPTY);
  };

  const isPercent = v.discountType === "percent";

  return (
    <form className="coupon-form" onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor="cf-code">Coupon code</label>
        <div className="row" style={{ gap: 8 }}>
          <input id="cf-code" className="input mono" value={v.code} onChange={set("code")} placeholder="SUMMER20" maxLength={20} />
          <button type="button" className="btn btn-outline" onClick={() => setV((s) => ({ ...s, code: randomCode() }))} title="Generate a code">
            <Icon name="sparkles" size={16} /> Generate
          </button>
        </div>
        {errors.code && <span className="form-error">{errors.code}</span>}
      </div>

      <div className="field">
        <label htmlFor="cf-desc">Description</label>
        <input id="cf-desc" className="input" value={v.description} onChange={set("description")} placeholder="20% off your first order" maxLength={120} />
      </div>

      <div className="field">
        <label>Discount type</label>
        <div className="segmented" role="radiogroup">
          {[
            { key: "percent", label: "Percentage", icon: "percent" },
            { key: "flat", label: "Flat amount", icon: "dollar" },
          ].map((t) => (
            <button
              type="button"
              key={t.key}
              role="radio"
              aria-checked={v.discountType === t.key}
              className={v.discountType === t.key ? "active" : ""}
              onClick={() => setV((s) => ({ ...s, discountType: t.key }))}
            >
              <Icon name={t.icon} size={16} /> {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid-2">
        <div className="field">
          <label htmlFor="cf-value">{isPercent ? "Percent off" : "Amount off"}</label>
          <div className="input-affix">
            <span>{isPercent ? "%" : "₹"}</span>
            <input id="cf-value" className="input" type="number" min="0" step="0.01" value={v.value} onChange={set("value")} placeholder={isPercent ? "20" : "50"} />
          </div>
          {errors.value && <span className="form-error">{errors.value}</span>}
        </div>
        <div className="field">
          <label htmlFor="cf-min">Minimum order</label>
          <div className="input-affix">
            <span>₹</span>
            <input id="cf-min" className="input" type="number" min="0" step="0.01" value={v.minOrder} onChange={set("minOrder")} placeholder="0" />
          </div>
        </div>
        {isPercent && (
          <div className="field">
            <label htmlFor="cf-max">Max discount</label>
            <div className="input-affix">
              <span>₹</span>
              <input id="cf-max" className="input" type="number" min="0" step="0.01" value={v.maxDiscount} onChange={set("maxDiscount")} placeholder="No cap" />
            </div>
          </div>
        )}
        <div className="field">
          <label htmlFor="cf-limit">Usage limit</label>
          <input id="cf-limit" className="input" type="number" min="0" step="1" value={v.usageLimit} onChange={set("usageLimit")} placeholder="Unlimited" />
        </div>
        <div className="field">
          <label htmlFor="cf-exp">Expires on</label>
          <input id="cf-exp" className="input" type="date" min={today()} value={v.expiresAt} onChange={set("expiresAt")} />
          <span className="field-hint">Leave empty to never expire</span>
        </div>
      </div>

      <div className="coupon-form-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? <span className="spinner" style={{ width: 18, height: 18 }} /> : <Icon name="plus" size={18} />}
          Create coupon
        </button>
      </div>
    </form>
  );
};

export default CouponForm;
