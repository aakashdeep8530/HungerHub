import "./ExploreMenu.css";
import { menu_list } from "../../assets/frontend_assets/assets";
import Icon from "../Icon/Icon";

const ExploreMenu = ({ category, setCategory, title = "Explore our menu", compact = false }) => {
  const pick = (name) => setCategory((prev) => (prev === name ? "All" : name));

  return (
    <section className={`explore-menu ${compact ? "compact" : ""}`} id="explore-menu">
      {!compact && (
        <div className="section-head">
          <div>
            <span className="eyebrow">
              <Icon name="sparkles" size={14} /> Categories
            </span>
            <h2 className="section-title">{title}</h2>
            <p className="section-sub">
              From crisp salads to indulgent desserts — pick a craving and we&apos;ll handle the rest.
            </p>
          </div>
        </div>
      )}
      <div className="explore-menu-list" role="tablist" aria-label="Food categories">
        <button
          role="tab"
          aria-selected={category === "All"}
          className={`explore-item ${category === "All" ? "active" : ""}`}
          onClick={() => setCategory("All")}
        >
          <span className="explore-img explore-all">
            <Icon name="grid" size={30} />
          </span>
          <span>All</span>
        </button>
        {menu_list.map((item) => (
          <button
            key={item.menu_name}
            role="tab"
            aria-selected={category === item.menu_name}
            className={`explore-item ${category === item.menu_name ? "active" : ""}`}
            onClick={() => pick(item.menu_name)}
          >
            <span className="explore-img">
              <img src={item.menu_image} alt="" />
            </span>
            <span>{item.menu_name}</span>
          </button>
        ))}
      </div>
    </section>
  );
};

export default ExploreMenu;
