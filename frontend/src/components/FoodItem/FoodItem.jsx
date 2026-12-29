import { useContext } from "react";
import "./FoodItem.css";
import { StoreContext } from "../../context/StoreContext";
import Icon from "../Icon/Icon";
import { money } from "../../utils/money";

export const QtyStepper = ({ id, size = "md" }) => {
  const { cartItems, addToCart, removeFromCart } = useContext(StoreContext);
  return (
    <div className={`qty qty-${size}`} onClick={(e) => e.stopPropagation()}>
      <button onClick={() => removeFromCart(id)} aria-label="Decrease quantity">
        <Icon name="minus" size={16} strokeWidth={2.4} />
      </button>
      <span aria-live="polite">{cartItems[id] || 0}</span>
      <button onClick={() => addToCart(id)} aria-label="Increase quantity">
        <Icon name="plus" size={16} strokeWidth={2.4} />
      </button>
    </div>
  );
};

const FoodItem = ({ food, onOpen }) => {
  const { cartItems, addToCart, url, favorites, toggleFavorite } = useContext(StoreContext);
  const { _id: id, name, price, description, image, isVeg, isBestseller, isAvailable, rating, numReviews } = food;
  const fav = favorites.includes(id);

  return (
    <article className={`food-card ${!isAvailable ? "unavailable" : ""}`} onClick={() => onOpen?.(food)}>
      <div className="food-card-media">
        <img src={`${url}/images/${image}`} alt={name} loading="lazy" />
        <div className="food-card-tags">
          {isBestseller && (
            <span className="badge food-tag-hot">
              <Icon name="fire" size={12} strokeWidth={2.2} /> Bestseller
            </span>
          )}
          {!isAvailable && <span className="badge food-tag-out">Sold out</span>}
        </div>
        <button
          className={`food-fav ${fav ? "on" : ""}`}
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(id);
          }}
          aria-label={fav ? "Remove from favourites" : "Add to favourites"}
          aria-pressed={fav}
        >
          <Icon name="heart" size={18} fill={fav ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="food-card-body">
        <div className="food-card-title">
          <span className={`diet ${isVeg ? "veg" : "nonveg"}`} title={isVeg ? "Vegetarian" : "Non-vegetarian"} />
          <h3>{name}</h3>
        </div>
        <p className="food-card-desc">{description}</p>
        <div className="food-card-foot">
          <div>
            <div className="food-card-price">{money(price)}</div>
            <div className="food-card-rating">
              <Icon name="star" size={14} fill="currentColor" strokeWidth={0} />
              {numReviews > 0 ? (
                <>
                  <b>{rating.toFixed(1)}</b> <span>({numReviews})</span>
                </>
              ) : (
                <span>New</span>
              )}
            </div>
          </div>
          {!isAvailable ? null : cartItems[id] ? (
            <QtyStepper id={id} />
          ) : (
            <button
              className="food-add"
              onClick={(e) => {
                e.stopPropagation();
                addToCart(id);
              }}
              aria-label={`Add ${name} to cart`}
            >
              <Icon name="plus" size={18} strokeWidth={2.4} /> Add
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

export const FoodItemSkeleton = () => (
  <div className="food-card skeleton-card">
    <div className="skeleton" style={{ aspectRatio: "4 / 3", borderRadius: 0 }} />
    <div className="food-card-body">
      <div className="skeleton" style={{ height: 20, width: "70%" }} />
      <div className="skeleton" style={{ height: 14, width: "100%", marginTop: 10 }} />
      <div className="skeleton" style={{ height: 14, width: "60%", marginTop: 6 }} />
      <div className="skeleton" style={{ height: 36, width: "40%", marginTop: 18 }} />
    </div>
  </div>
);

export default FoodItem;
