import { useContext, useMemo, useState } from "react";
import "./FoodDisplay.css";
import { StoreContext } from "../../context/StoreContext";
import FoodItem, { FoodItemSkeleton } from "../FoodItem/FoodItem";
import FoodModal from "../FoodModal/FoodModal";
import Icon from "../Icon/Icon";

const SORTS = {
  popular: { label: "Popular", fn: (a, b) => b.isBestseller - a.isBestseller || b.numReviews - a.numReviews },
  rating: { label: "Top rated", fn: (a, b) => b.rating - a.rating || b.numReviews - a.numReviews },
  priceAsc: { label: "Price: low to high", fn: (a, b) => a.price - b.price },
  priceDesc: { label: "Price: high to low", fn: (a, b) => b.price - a.price },
  name: { label: "Name (A–Z)", fn: (a, b) => a.name.localeCompare(b.name) },
};

const FoodDisplay = ({
  category = "All",
  search = "",
  onSearch,
  title = "Top dishes near you",
  subtitle,
  limit,
  showToolbar = true,
  footer,
}) => {
  const { food_list, foodLoading } = useContext(StoreContext);
  const [sort, setSort] = useState("popular");
  const [vegOnly, setVegOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState(0); // 0 = any
  const [open, setOpen] = useState(null);

  const list = useMemo(() => {
    const term = search.trim().toLowerCase();
    let out = food_list.filter(
      (f) =>
        (category === "All" || f.category === category) &&
        (!vegOnly || f.isVeg) &&
        (!maxPrice || f.price <= maxPrice) &&
        (!term || `${f.name} ${f.description} ${f.category}`.toLowerCase().includes(term))
    );
    out = [...out].sort((a, b) => b.isAvailable - a.isAvailable || SORTS[sort].fn(a, b));
    return limit ? out.slice(0, limit) : out;
  }, [food_list, category, search, vegOnly, maxPrice, sort, limit]);

  const resetFilters = () => {
    setVegOnly(false);
    setMaxPrice(0);
    onSearch?.("");
  };

  return (
    <section className="food-display" id="food-display">
      <div className="section-head">
        <div>
          <h2 className="section-title">{title}</h2>
          {subtitle && <p className="section-sub">{subtitle}</p>}
        </div>
        {showToolbar && (
          <div className="food-toolbar">
            {onSearch && (
              <div className="food-search">
                <Icon name="search" size={18} />
                <input
                  value={search}
                  onChange={(e) => onSearch(e.target.value)}
                  placeholder="Search dishes"
                  aria-label="Search dishes"
                />
                {search && (
                  <button onClick={() => onSearch("")} aria-label="Clear search">
                    <Icon name="x" size={16} />
                  </button>
                )}
              </div>
            )}
            <button className={`chip ${vegOnly ? "active veg-on" : ""}`} onClick={() => setVegOnly((v) => !v)} aria-pressed={vegOnly}>
              <span className="diet veg" /> Veg only
            </button>
            <select className="select food-select" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} aria-label="Max price">
              <option value={0}>Any price</option>
              <option value={150}>Under ₹150</option>
              <option value={200}>Under ₹200</option>
              <option value={250}>Under ₹250</option>
            </select>
            <select className="select food-select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort by">
              {Object.entries(SORTS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {showToolbar && !foodLoading && (
        <p className="food-count muted small">
          Showing {list.length} {list.length === 1 ? "dish" : "dishes"}
          {category !== "All" && <> in <b>{category}</b></>}
          {search.trim() && <> for “{search.trim()}”</>}
        </p>
      )}

      <div className="food-grid">
        {foodLoading
          ? Array.from({ length: 8 }, (_, i) => <FoodItemSkeleton key={i} />)
          : list.map((food, i) => (
              <div key={food._id} style={{ animationDelay: `${Math.min(i, 12) * 40}ms` }} className="food-grid-cell">
                <FoodItem food={food} onOpen={setOpen} />
              </div>
            ))}
      </div>

      {!foodLoading && list.length === 0 && (
        <div className="empty">
          <div className="empty-icon">
            <Icon name="search" size={36} />
          </div>
          <h3>No dishes found</h3>
          <p>Try a different search, category or filter.</p>
          <button className="btn btn-outline" onClick={resetFilters}>
            Reset filters
          </button>
        </div>
      )}

      {footer}
      {open && <FoodModal food={food_list.find((f) => f._id === open._id) || open} onClose={() => setOpen(null)} />}
    </section>
  );
};

export default FoodDisplay;
