import Icon from "../Icon/Icon";
import "./HowItWorks.css";

const FEATURES = [
  { icon: "truck", title: "Fast delivery", text: "Hot meals at your door in about 30 minutes." },
  { icon: "leaf", title: "Fresh ingredients", text: "Cooked to order with locally sourced produce." },
  { icon: "shield", title: "Secure checkout", text: "Pay by card or cash on delivery — your choice." },
  { icon: "package", title: "Live tracking", text: "Follow every step from kitchen to doorstep." },
];

const HowItWorks = () => (
  <section className="features">
    {FEATURES.map((f) => (
      <div key={f.title} className="feature card">
        <span className="feature-icon">
          <Icon name={f.icon} size={22} />
        </span>
        <div>
          <h3>{f.title}</h3>
          <p>{f.text}</p>
        </div>
      </div>
    ))}
  </section>
);

export default HowItWorks;
