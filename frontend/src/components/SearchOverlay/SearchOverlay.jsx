import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./SearchOverlay.css";
import { StoreContext } from "../../context/StoreContext";
import Icon from "../Icon/Icon";
import { money } from "../../utils/money";

const SearchOverlay = ({ onClose }) => {
  const { food_list, url, addToCart } = useContext(StoreContext);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return food_list.filter((f) => f.isBestseller).slice(0, 6);
    return food_list
      .filter((f) => `${f.name} ${f.category} ${f.description}`.toLowerCase().includes(term))
      .slice(0, 8);
  }, [q, food_list]);

  useEffect(() => setActive(0), [q]);

  const goToMenu = () => {
    navigate(`/menu${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`);
    onClose();
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (results[active] && q.trim()) {
        navigate(`/menu?q=${encodeURIComponent(results[active].name)}`);
        onClose();
      } else goToMenu();
    }
  };

  return (
    <div className="search-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="search-panel card" role="dialog" aria-label="Search dishes">
        <div className="search-input-row">
          <Icon name="search" size={20} />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search pasta, salad, ice cream…"
            aria-label="Search"
          />
          <kbd onClick={onClose}>Esc</kbd>
        </div>
        <div className="search-results">
          <p className="search-label">{q.trim() ? `${results.length} results` : "Popular right now"}</p>
          {results.length === 0 && <p className="search-none">No dishes match “{q}”. Try another word.</p>}
          {results.map((f, i) => (
            <div
              key={f._id}
              className={`search-item ${i === active ? "active" : ""}`}
              onMouseEnter={() => setActive(i)}
              onClick={() => {
                navigate(`/menu?q=${encodeURIComponent(f.name)}`);
                onClose();
              }}
            >
              <img src={`${url}/images/${f.image}`} alt="" />
              <div className="search-item-info">
                <strong>{f.name}</strong>
                <span className="muted small">{f.category}</span>
              </div>
              <span className="search-price">{money(f.price)}</span>
              <button
                className="icon-btn search-add"
                disabled={!f.isAvailable}
                onClick={(e) => {
                  e.stopPropagation();
                  addToCart(f._id);
                }}
                aria-label={`Add ${f.name} to cart`}
              >
                <Icon name="plus" size={18} />
              </button>
            </div>
          ))}
        </div>
        <button className="search-all" onClick={goToMenu}>
          See full menu <Icon name="arrowRight" size={16} />
        </button>
      </div>
    </div>
  );
};

export default SearchOverlay;
