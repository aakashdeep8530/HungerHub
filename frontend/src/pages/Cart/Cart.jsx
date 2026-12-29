import { useContext, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Cart.css";
import { StoreContext } from "../../context/StoreContext";
import { QtyStepper } from "../../components/FoodItem/FoodItem";
import Icon from "../../components/Icon/Icon";
import OrderSummary from "../../components/OrderSummary/OrderSummary";
import { money } from "../../utils/money";

const Cart = () => {
  const { cartLines, deleteFromCart, clearCart, url, food_list, addToCart, cartItems, token, setShowLogin } =
    useContext(StoreContext);
  const navigate = useNavigate();

  const suggestions = useMemo(() => {
    const inCart = new Set(cartLines.map((l) => l.item._id));
    const cats = new Set(cartLines.map((l) => l.item.category));
    return food_list
      .filter((f) => !inCart.has(f._id) && f.isAvailable)
      .sort((a, b) => cats.has(b.category) - cats.has(a.category) || b.isBestseller - a.isBestseller)
      .slice(0, 4);
  }, [cartLines, food_list]);

  if (cartLines.length === 0) {
    return (
      <div className="container page">
        <div className="empty">
          <div className="empty-icon">
            <Icon name="bag" size={38} />
          </div>
          <h3>Your cart is empty</h3>
          <p>Looks like you haven&apos;t added anything yet. Let&apos;s fix that!</p>
          <Link to="/menu" className="btn btn-primary btn-lg">
            Browse the menu
          </Link>
        </div>
      </div>
    );
  }

  const checkout = () => {
    if (!token) {
      setShowLogin(true);
      return;
    }
    navigate("/order");
  };

  return (
    <div className="container page">
      <div className="cart-head">
        <div>
          <h1 className="page-title">Your cart</h1>
          <p className="page-sub">
            {cartLines.reduce((s, l) => s + l.quantity, 0)} items from HungerHub Kitchen
          </p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={() => clearCart()}>
          <Icon name="trash" size={16} /> Clear cart
        </button>
      </div>

      <div className="cart-layout">
        <div className="cart-items">
          {cartLines.map(({ item, quantity }) => (
            <div key={item._id} className="cart-line card">
              <img src={`${url}/images/${item.image}`} alt={item.name} />
              <div className="cart-line-info">
                <div className="cart-line-title">
                  <span className={`diet ${item.isVeg ? "veg" : "nonveg"}`} />
                  <h3>{item.name}</h3>
                </div>
                <span className="muted small">
                  {item.category} · {money(item.price)} each
                </span>
                {!item.isAvailable && <span className="badge badge-danger">Unavailable — please remove</span>}
              </div>
              <QtyStepper id={item._id} size="sm" />
              <strong className="cart-line-total">{money(item.price * quantity)}</strong>
              <button className="icon-btn cart-line-remove" onClick={() => deleteFromCart(item._id)} aria-label={`Remove ${item.name}`}>
                <Icon name="trash" size={18} />
              </button>
            </div>
          ))}

          {suggestions.length > 0 && (
            <div className="suggest">
              <h3>You might also like</h3>
              <div className="suggest-grid">
                {suggestions.map((f) => (
                  <div key={f._id} className="suggest-item card">
                    <img src={`${url}/images/${f.image}`} alt={f.name} />
                    <div>
                      <strong>{f.name}</strong>
                      <span className="muted small">{money(f.price)}</span>
                    </div>
                    <button className="icon-btn suggest-add" onClick={() => addToCart(f._id)} aria-label={`Add ${f.name}`}>
                      <Icon name={cartItems[f._id] ? "check" : "plus"} size={18} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <aside className="cart-aside">
          <OrderSummary>
            <button className="btn btn-primary btn-lg btn-block" onClick={checkout}>
              {token ? "Proceed to checkout" : "Sign in to checkout"} <Icon name="arrowRight" size={18} />
            </button>
            <Link to="/menu" className="btn btn-ghost btn-block">
              Continue shopping
            </Link>
          </OrderSummary>
        </aside>
      </div>
    </div>
  );
};

export default Cart;
