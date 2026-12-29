import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Header.css";
import { assets } from "../../assets/frontend_assets/assets";
import { StoreContext } from "../../context/StoreContext";
import Icon from "../Icon/Icon";
import { money } from "../../utils/money";

const Header = () => {
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const { food_list, config } = useContext(StoreContext);

  const onSearch = (e) => {
    e.preventDefault();
    navigate(`/menu${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`);
  };

  return (
    <section className="hero">
      <div className="hero-copy">
        <span className="hero-pill">
          <Icon name="truck" size={16} />
          {config.freeDeliveryThreshold > 0
            ? `Free delivery on orders over ${money(config.freeDeliveryThreshold)}`
            : "Fast delivery to your door"}
        </span>
        <h1>
          Delicious food, <span className="hero-hl">delivered</span> hot &amp; fresh.
        </h1>
        <p>
          Choose from a diverse menu of dishes crafted with the finest ingredients. Order in seconds, track it live,
          and enjoy restaurant-quality meals at home.
        </p>
        <form className="hero-search" onSubmit={onSearch}>
          <Icon name="search" size={20} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="What are you craving today?"
            aria-label="Search dishes"
          />
          <button className="btn btn-primary">Find food</button>
        </form>
        <div className="hero-stats">
          <div>
            <strong>{food_list.length || "30"}+</strong>
            <span>Dishes</span>
          </div>
          <div>
            <strong>30 min</strong>
            <span>Avg. delivery</span>
          </div>
          <div>
            <strong>4.8★</strong>
            <span>Customer rating</span>
          </div>
        </div>
      </div>
      <div className="hero-visual" aria-hidden="true">
        <img src={assets.header_img} alt="" />
        <div className="hero-float hero-float-1 card">
          <span className="hero-float-icon">
            <Icon name="clock" size={18} />
          </span>
          <div>
            <strong>On time</strong>
            <span>Live order tracking</span>
          </div>
        </div>
        <div className="hero-float hero-float-2 card">
          <span className="hero-float-icon green">
            <Icon name="leaf" size={18} />
          </span>
          <div>
            <strong>Fresh daily</strong>
            <span>Locally sourced</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Header;
