import { compact, money } from "../../utils/format";

const dayLabel = (iso, isLast) =>
  isLast ? "Today" : new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });

const fullDate = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric", timeZone: "UTC" });

// Rounds the axis max up to a "nice" number (1, 2, 5 × 10^n).
const niceMax = (value) => {
  if (value <= 0) return 10;
  const pow = 10 ** Math.floor(Math.log10(value));
  const n = value / pow;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * pow;
};

const RevenueChart = ({ days = [] }) => {
  const max = niceMax(Math.max(0, ...days.map((d) => d.revenue)));
  const ticks = [1, 0.75, 0.5, 0.25, 0];

  return (
    <div className="rev-chart" role="img" aria-label="Revenue for the last 7 days">
      <div className="rev-axis">
        {ticks.map((t) => (
          <span key={t}>{t === 0 ? "₹0" : `₹${compact(max * t)}`}</span>
        ))}
      </div>
      <div className="rev-plot">
        <div className="rev-grid">
          {ticks.map((t) => (
            <span key={t} />
          ))}
        </div>
        <div className="rev-bars">
          {days.map((d, i) => {
            const pct = (d.revenue / max) * 100;
            const isLast = i === days.length - 1;
            const tip = `${fullDate(d.date)}: ${money(d.revenue)} from ${d.orders} order${d.orders === 1 ? "" : "s"}`;
            return (
              <div key={d.date} className={`rev-col ${isLast ? "is-today" : ""}`} title={tip}>
                <div className="rev-bar-area">
                  <div className={`rev-bar ${d.revenue === 0 ? "is-zero" : ""}`} style={{ height: `${Math.max(pct, 1.5)}%` }}>
                    <span className="rev-tip">
                      <strong>{money(d.revenue)}</strong>
                      {d.orders} order{d.orders === 1 ? "" : "s"}
                    </span>
                  </div>
                </div>
                <span className="rev-day">{dayLabel(d.date, isLast)}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default RevenueChart;
