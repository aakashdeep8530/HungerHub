import "./AppDownload.css";
import { assets } from "../../assets/frontend_assets/assets";
import Icon from "../Icon/Icon";

const AppDownload = () => (
  <section className="app-download" id="app-download">
    <div className="app-download-copy">
      <span className="eyebrow" style={{ color: "var(--accent)" }}>
        <Icon name="sparkles" size={14} /> Coming soon
      </span>
      <h2>Your favourite food, one tap away</h2>
      <p>Get the HungerHub app for faster reordering, live order tracking and app-only deals.</p>
      <div className="app-download-platforms">
        <img src={assets.play_store} alt="Get it on Google Play" />
        <img src={assets.app_store} alt="Download on the App Store" />
      </div>
    </div>
    <div className="app-download-art" aria-hidden="true">
      <div className="phone">
        <div className="phone-notch" />
        <div className="phone-row" />
        <div className="phone-card" />
        <div className="phone-card short" />
        <div className="phone-btn" />
      </div>
    </div>
  </section>
);

export default AppDownload;
