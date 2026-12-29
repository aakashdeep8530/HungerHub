import { useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import "./FoodModal.css";
import { StoreContext } from "../../context/StoreContext";
import Icon from "../Icon/Icon";
import Rating from "../Rating/Rating";
import { money } from "../../utils/money";
import { QtyStepper } from "../FoodItem/FoodItem";

const timeAgo = (date) => {
  const s = (Date.now() - new Date(date)) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 2592000) return `${Math.floor(s / 86400)}d ago`;
  return new Date(date).toLocaleDateString();
};

const FoodModal = ({ food, onClose }) => {
  const { url, api, token, user, cartItems, addToCart, favorites, toggleFavorite, updateFood, setShowLogin } =
    useContext(StoreContext);
  const [reviews, setReviews] = useState(null);
  const [myRating, setMyRating] = useState(0);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const fav = favorites.includes(food._id);

  useEffect(() => {
    api
      .get(`/api/review/${food._id}`)
      .then(({ data }) => setReviews(data.success ? data.data : []))
      .catch(() => setReviews([]));
  }, [api, food._id]);

  // prefill with the user's own review if they left one
  useEffect(() => {
    if (!reviews || !user) return;
    const mine = reviews.find((r) => r.userId === user._id);
    if (mine) {
      setMyRating(mine.rating);
      setComment(mine.comment);
    }
  }, [reviews, user]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const submitReview = async (e) => {
    e.preventDefault();
    if (!myRating) return toast.error("Please pick a star rating");
    setSaving(true);
    try {
      const { data } = await api.post("/api/review/add", { foodId: food._id, rating: myRating, comment });
      if (data.success) {
        toast.success(data.message);
        updateFood(data.data);
        const { data: list } = await api.get(`/api/review/${food._id}`);
        if (list.success) setReviews(list.data);
      } else toast.error(data.message);
    } catch {
      toast.error("Couldn't save your review");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="food-modal card" role="dialog" aria-modal="true" aria-label={food.name}>
        <button className="icon-btn modal-close" onClick={onClose} aria-label="Close">
          <Icon name="x" />
        </button>

        <div className="food-modal-media">
          <img src={`${url}/images/${food.image}`} alt={food.name} />
        </div>

        <div className="food-modal-body">
          <div className="food-modal-tags">
            <span className={`badge ${food.isVeg ? "badge-success" : "badge-danger"}`}>
              <span className={`diet ${food.isVeg ? "veg" : "nonveg"}`} style={{ width: 12, height: 12 }} />
              {food.isVeg ? "Vegetarian" : "Non-veg"}
            </span>
            <span className="badge">{food.category}</span>
            {food.isBestseller && (
              <span className="badge badge-brand">
                <Icon name="fire" size={12} /> Bestseller
              </span>
            )}
          </div>
          <h2>{food.name}</h2>
          <div className="food-modal-rating">
            <Rating value={food.rating} />
            <span className="muted small">
              {food.numReviews > 0 ? `${food.rating.toFixed(1)} · ${food.numReviews} reviews` : "No reviews yet"}
            </span>
          </div>
          <p className="food-modal-desc">{food.description}</p>

          <div className="food-modal-buy">
            <span className="food-modal-price">{money(food.price)}</span>
            <button
              className={`icon-btn food-modal-fav ${fav ? "on" : ""}`}
              onClick={() => toggleFavorite(food._id)}
              aria-label={fav ? "Remove from favourites" : "Add to favourites"}
            >
              <Icon name="heart" fill={fav ? "currentColor" : "none"} />
            </button>
            {!food.isAvailable ? (
              <span className="badge badge-danger">Currently unavailable</span>
            ) : cartItems[food._id] ? (
              <QtyStepper id={food._id} size="lg" />
            ) : (
              <button className="btn btn-primary btn-lg" onClick={() => addToCart(food._id)}>
                <Icon name="bag" size={18} /> Add to cart
              </button>
            )}
          </div>

          <hr className="divider" />

          <div className="reviews">
            <h3>Reviews</h3>
            {token ? (
              <form className="review-form" onSubmit={submitReview}>
                <div className="review-form-top">
                  <span className="small muted">Your rating</span>
                  <Rating value={myRating} onChange={setMyRating} size={22} />
                </div>
                <textarea
                  className="textarea"
                  rows={2}
                  maxLength={500}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="What did you think? (optional)"
                />
                <button className="btn btn-dark btn-sm" disabled={saving}>
                  {saving ? <span className="spinner" style={{ width: 16, height: 16 }} /> : "Post review"}
                </button>
              </form>
            ) : (
              <p className="small muted">
                <button className="link-btn" onClick={() => setShowLogin(true)}>
                  Sign in
                </button>{" "}
                to rate this dish.
              </p>
            )}

            <div className="review-list">
              {reviews === null &&
                [0, 1].map((i) => <div key={i} className="skeleton" style={{ height: 56, marginBottom: 10 }} />)}
              {reviews?.length === 0 && <p className="small muted">Be the first to review {food.name}.</p>}
              {reviews?.map((r) => (
                <div key={r._id} className="review">
                  <div className="review-avatar">{r.userName.charAt(0).toUpperCase()}</div>
                  <div>
                    <div className="review-head">
                      <strong>{r.userName}</strong>
                      <Rating value={r.rating} size={13} />
                      <span className="muted small">{timeAgo(r.updatedAt || r.createdAt)}</span>
                    </div>
                    {r.comment && <p>{r.comment}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FoodModal;
