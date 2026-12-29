import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { StoreContext } from "../../context/StoreContext";
import FoodItem from "../../components/FoodItem/FoodItem";
import FoodModal from "../../components/FoodModal/FoodModal";
import Icon from "../../components/Icon/Icon";

const Favorites = () => {
  const { token, favorites, food_list, setShowLogin } = useContext(StoreContext);
  const [open, setOpen] = useState(null);
  const items = food_list.filter((f) => favorites.includes(f._id));

  return (
    <div className="container page">
      <h1 className="page-title">Favourites</h1>
      <p className="page-sub">Dishes you&apos;ve saved for later.</p>

      {!token ? (
        <div className="empty">
          <div className="empty-icon">
            <Icon name="heart" size={36} />
          </div>
          <h3>Sign in to see your favourites</h3>
          <p>Tap the heart on any dish to save it here.</p>
          <button className="btn btn-primary" onClick={() => setShowLogin(true)}>
            Sign in
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">
            <Icon name="heart" size={36} />
          </div>
          <h3>No favourites yet</h3>
          <p>Tap the heart on any dish to save it here for quick reordering.</p>
          <Link to="/menu" className="btn btn-primary">
            Browse the menu
          </Link>
        </div>
      ) : (
        <div className="food-grid" style={{ marginTop: 28 }}>
          {items.map((f) => (
            <div key={f._id} className="food-grid-cell">
              <FoodItem food={f} onOpen={setOpen} />
            </div>
          ))}
        </div>
      )}
      {open && <FoodModal food={food_list.find((f) => f._id === open._id) || open} onClose={() => setOpen(null)} />}
    </div>
  );
};

export default Favorites;
