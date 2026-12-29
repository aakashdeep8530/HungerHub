import "./Logo.css";

export const BRAND = "HungerHub";

// Text logo: a steaming-bowl mark plus "Hunger" (inherits text colour) and "Hub" (brand colour).
const Logo = ({ size = 26, className = "" }) => (
  <span className={`logo ${className}`} style={{ fontSize: size }} aria-label={BRAND} role="img">
    <span className="logo-mark" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3.5 12h17a8.5 8.5 0 0 1-17 0Z" fill="currentColor" fillOpacity=".18" />
        <path d="M9 3.5c-1 1.2 1 2.3 0 3.5M12.5 3.5c-1 1.2 1 2.3 0 3.5M16 3.5c-1 1.2 1 2.3 0 3.5" />
      </svg>
    </span>
    <span className="logo-text" aria-hidden="true">
      Hunger<span>Hub</span>
    </span>
  </span>
);

export default Logo;
