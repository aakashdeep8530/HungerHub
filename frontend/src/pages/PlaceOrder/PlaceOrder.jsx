import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "./PlaceOrder.css";
import { StoreContext } from "../../context/StoreContext";
import OrderSummary from "../../components/OrderSummary/OrderSummary";
import { money } from "../../utils/money";
import Icon from "../../components/Icon/Icon";

const EMPTY = { firstName: "", lastName: "", email: "", street: "", city: "", state: "", zipcode: "", country: "", phone: "" };

const PlaceOrder = () => {
  const navigate = useNavigate();
  const { api, token, user, cartItems, cartLines, cartReady, foodLoading, coupon, config, clearCart, setUser, url } =
    useContext(StoreContext);
  const [data, setData] = useState(EMPTY);
  const [payment, setPayment] = useState("cod");
  const [saveAddress, setSaveAddress] = useState(true);
  const [placing, setPlacing] = useState(false);

  // redirect if not allowed here
  useEffect(() => {
    if (!token) {
      toast.info("Please sign in first");
      navigate("/cart");
    }
  }, [token, navigate]);
  useEffect(() => {
    if (cartReady && !foodLoading && !placing && cartLines.length === 0) navigate("/cart");
  }, [cartReady, foodLoading, cartLines.length, navigate, placing]);

  useEffect(() => {
    if (config.stripeEnabled) setPayment("stripe");
  }, [config.stripeEnabled]);

  // prefill from saved profile
  useEffect(() => {
    if (!user) return;
    const [first = "", ...rest] = (user.name || "").split(" ");
    setData((d) => ({
      ...d,
      firstName: d.firstName || first,
      lastName: d.lastName || rest.join(" "),
      email: d.email || user.email || "",
      phone: d.phone || user.phone || "",
      ...Object.fromEntries(Object.entries(user.address || {}).filter(([, v]) => v)),
    }));
  }, [user]);

  const onChange = (e) => setData((d) => ({ ...d, [e.target.name]: e.target.value }));

  const placeOrder = async (e) => {
    e.preventDefault();
    setPlacing(true);
    try {
      const { data: res } = await api.post("/api/order/place", {
        address: data,
        items: cartItems,
        couponCode: coupon?.code || "",
        paymentMethod: payment,
        saveAddress,
      });
      if (!res.success) {
        toast.error(res.message || "Couldn't place your order");
        setPlacing(false);
        return;
      }
      if (saveAddress && user) setUser({ ...user, address: data, phone: data.phone });
      if (res.session_url) {
        window.location.replace(res.session_url);
        return;
      }
      await clearCart(false);
      toast.success("Order placed! We're on it.");
      navigate(`/myorders?placed=${res.orderId}`);
    } catch {
      toast.error("Couldn't reach the server");
      setPlacing(false);
    }
  };

  const field = (name, label, props = {}) => (
    <div className="field">
      <label htmlFor={`po-${name}`}>{label}</label>
      <input id={`po-${name}`} className="input" name={name} value={data[name]} onChange={onChange} required {...props} />
    </div>
  );

  return (
    <form className="container page" onSubmit={placeOrder}>
      <Link to="/cart" className="back-link">
        <Icon name="chevronLeft" size={18} /> Back to cart
      </Link>
      <h1 className="page-title">Checkout</h1>

      <div className="checkout">
        <div className="checkout-main">
          <section className="checkout-block card">
            <h2>
              <span className="step">1</span> Delivery details
            </h2>
            <div className="grid-2">
              {field("firstName", "First name", { autoComplete: "given-name" })}
              {field("lastName", "Last name", { autoComplete: "family-name" })}
            </div>
            <div className="grid-2">
              {field("email", "Email", { type: "email", autoComplete: "email" })}
              {field("phone", "Phone", { type: "tel", autoComplete: "tel" })}
            </div>
            {field("street", "Street address", { autoComplete: "street-address" })}
            <div className="grid-2">
              {field("city", "City", { autoComplete: "address-level2" })}
              {field("state", "State / Province", { autoComplete: "address-level1" })}
            </div>
            <div className="grid-2">
              {field("zipcode", "ZIP / Postal code", { autoComplete: "postal-code" })}
              {field("country", "Country", { autoComplete: "country-name" })}
            </div>
            <label className="check">
              <input type="checkbox" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} />
              Save this address for next time
            </label>
          </section>

          <section className="checkout-block card">
            <h2>
              <span className="step">2</span> Payment method
            </h2>
            <div className="pay-options">
              <label className={`pay-option ${payment === "stripe" ? "active" : ""} ${!config.stripeEnabled ? "disabled" : ""}`}>
                <input
                  type="radio"
                  name="payment"
                  value="stripe"
                  checked={payment === "stripe"}
                  disabled={!config.stripeEnabled}
                  onChange={() => setPayment("stripe")}
                />
                <Icon name="card" size={22} />
                <div>
                  <strong>Card payment</strong>
                  <span className="small muted">{config.stripeEnabled ? "Secure checkout with Stripe" : "Not available right now"}</span>
                </div>
              </label>
              <label className={`pay-option ${payment === "cod" ? "active" : ""}`}>
                <input type="radio" name="payment" value="cod" checked={payment === "cod"} onChange={() => setPayment("cod")} />
                <Icon name="cash" size={22} />
                <div>
                  <strong>Cash on delivery</strong>
                  <span className="small muted">Pay when your food arrives</span>
                </div>
              </label>
            </div>
          </section>
        </div>

        <aside className="checkout-aside">
          <div className="checkout-items card">
            <h3>Your items</h3>
            {cartLines.map(({ item, quantity }) => (
              <div key={item._id} className="checkout-item">
                <img src={`${url}/images/${item.image}`} alt="" />
                <span className="checkout-item-qty">{quantity}×</span>
                <span className="checkout-item-name">{item.name}</span>
                <span>{money(item.price * quantity)}</span>
              </div>
            ))}
          </div>
          <OrderSummary>
            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={placing}>
              {placing ? (
                <span className="spinner" />
              ) : payment === "stripe" ? (
                <>
                  <Icon name="shield" size={18} /> Pay securely
                </>
              ) : (
                <>Place order</>
              )}
            </button>
            <p className="small muted" style={{ textAlign: "center" }}>
              By placing your order you agree to our terms.
            </p>
          </OrderSummary>
        </aside>
      </div>
    </form>
  );
};

export default PlaceOrder;
