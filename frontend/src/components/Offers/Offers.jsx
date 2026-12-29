import { useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import "./Offers.css";
import { StoreContext } from "../../context/StoreContext";
import Icon from "../Icon/Icon";
import { money } from "../../utils/money";

const describe = (c) => {
  const amount = c.discountType === "percent" ? `${c.value}% OFF` : `${money(c.value)} OFF`;
  const conditions = [
    c.minOrder > 0 && `on orders over ${money(c.minOrder)}`,
    c.discountType === "percent" && c.maxDiscount > 0 && `up to ${money(c.maxDiscount)}`,
  ].filter(Boolean);
  return { amount, conditions: conditions.join(", ") || "on any order" };
};

const Offers = () => {
  const { api } = useContext(StoreContext);
  const [coupons, setCoupons] = useState([]);

  useEffect(() => {
    api
      .get("/api/coupon/public")
      .then(({ data }) => data.success && setCoupons(data.data))
      .catch(() => {});
  }, [api]);

  if (coupons.length === 0) return null;

  const copy = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success(`Code ${code} copied — apply it in your cart`);
    } catch {
      toast.info(`Use code ${code} in your cart`);
    }
  };

  return (
    <section className="section offers" id="offers">
      <div className="section-head">
        <div>
          <span className="eyebrow">
            <Icon name="tag" size={14} /> Deals
          </span>
          <h2 className="section-title">Today&apos;s offers</h2>
          <p className="section-sub">Tap a code to copy it, then apply it at checkout.</p>
        </div>
      </div>
      <div className="offers-grid">
        {coupons.map((c, i) => {
          const d = describe(c);
          return (
            <button key={c._id} className={`offer offer-${i % 3}`} onClick={() => copy(c.code)}>
              <span className="offer-amount">{d.amount}</span>
              <span className="offer-cond">{c.description || d.conditions}</span>
              <span className="offer-code">
                <Icon name="tag" size={14} /> {c.code}
                <span className="offer-copy">Copy</span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default Offers;
