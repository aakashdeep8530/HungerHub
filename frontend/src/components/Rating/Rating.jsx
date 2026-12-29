import Icon from "../Icon/Icon";

// Read-only star rating, or interactive when `onChange` is passed.
const Rating = ({ value = 0, size = 16, onChange }) => (
  <span style={{ display: "inline-flex", gap: 2 }} role={onChange ? "radiogroup" : "img"} aria-label={`${value} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((n) => {
      const filled = value >= n - 0.25;
      const star = (
        <Icon
          name="star"
          size={size}
          strokeWidth={1.5}
          fill={filled ? "currentColor" : "none"}
          style={{ color: filled ? "var(--accent)" : "var(--text-3)" }}
        />
      );
      return onChange ? (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          onClick={() => onChange(n)}
          style={{ lineHeight: 0, padding: 2 }}
        >
          {star}
        </button>
      ) : (
        <span key={n} style={{ lineHeight: 0 }}>
          {star}
        </span>
      );
    })}
  </span>
);

export default Rating;
