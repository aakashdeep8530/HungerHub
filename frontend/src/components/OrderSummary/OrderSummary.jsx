import { useContext, useState } from "react";
import { StoreContext } from "../../context/StoreContext";
import { money } from "../../utils/money";
import Icon from "../Icon/Icon";
import "../../pages/Cart/Cart.css";

// Order totals card shared by the cart and checkout pages.
const OrderSummary = ({ children, showPromo = true }) => {
  const { getTotalCartAmount, getDeliveryFee, coupon, setCoupon, applyCoupon, config } = useContext(StoreContext);
  const [code, setCode] = useState("");
  const [applying, setApplying] = useState(false);
  const subtotal = getTotalCartAmount();
  const delivery = getDeliveryFee(subtotal);
  const discount = coupon?.discount || 0;
  const total = Math.max(subtotal + delivery - discount, 0);
  const threshold = config.freeDeliveryThreshold;
  const remaining = threshold > 0 ? Math.max(threshold - subtotal, 0) : 0;

  const onApply = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    setApplying(true);
    try {
      if (await applyCoupon(code.trim())) setCode("");
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="summary card">
      <h2>Order summary</h2>

      {threshold > 0 && subtotal > 0 && (
        <div className="free-ship">
          <p className="small">
            {remaining > 0 ? (
              <>
                Add <b>{money(remaining)}</b> more for <b>free delivery</b>
              </>
            ) : (
              <>
                <Icon name="check" size={14} strokeWidth={2.5} /> You&apos;ve unlocked <b>free delivery</b>!
              </>
            )}
          </p>
          <div className="free-ship-bar">
            <span style={{ width: `${Math.min((subtotal / threshold) * 100, 100)}%` }} />
          </div>
        </div>
      )}

      {showPromo &&
        (coupon ? (
          <div className="promo-applied">
            <Icon name="tag" size={16} />
            <div>
              <b>{coupon.code}</b>
              <span className="small muted">{coupon.description || "Promo applied"}</span>
            </div>
            <button onClick={() => setCoupon(null)} aria-label="Remove promo code">
              <Icon name="x" size={16} />
            </button>
          </div>
        ) : (
          <form className="promo" onSubmit={onApply}>
            <input
              className="input"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="Promo code"
              aria-label="Promo code"
            />
            <button className="btn btn-dark" disabled={applying || !code.trim() || subtotal === 0}>
              {applying ? <span className="spinner" style={{ width: 16, height: 16 }} /> : "Apply"}
            </button>
          </form>
        ))}

      <div className="summary-rows">
        <div>
          <span>Subtotal</span>
          <span>{money(subtotal)}</span>
        </div>
        <div>
          <span>Delivery fee</span>
          <span>{delivery === 0 && subtotal > 0 ? <span className="free">Free</span> : money(delivery)}</span>
        </div>
        {discount > 0 && (
          <div className="discount">
            <span>Discount ({coupon.code})</span>
            <span>−{money(discount)}</span>
          </div>
        )}
        <hr className="divider" />
        <div className="summary-total">
          <span>Total</span>
          <span>{money(total)}</span>
        </div>
      </div>
      {children}
    </div>
  );
};

export default OrderSummary;
