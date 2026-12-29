import { useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { assets } from "../../assets/assets";
import { useStore } from "../../context/store";
import { NAV_ITEMS } from "../../nav";
import Icon from "../Icon/Icon";

const Topbar = ({ onMenu }) => {
  const { pathname } = useLocation();
  const { user, logout, theme, toggleTheme } = useStore();
  const page = NAV_ITEMS.find((n) => pathname.startsWith(n.to));

  const onLogout = () => {
    logout();
    toast.success("Logged out");
  };

  return (
    <header className="topbar">
      <button className="icon-btn topbar-menu" onClick={onMenu} aria-label="Open menu">
        <Icon name="menu" />
      </button>
      <div className="topbar-title">
        <h1>{page?.label || "Admin"}</h1>
        {page?.subtitle && <p>{page.subtitle}</p>}
      </div>
      <div className="topbar-actions">
        <button
          className="icon-btn"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          title={theme === "dark" ? "Light mode" : "Dark mode"}
        >
          <Icon name={theme === "dark" ? "sun" : "moon"} />
        </button>
        <div className="topbar-user">
          <img src={assets.profile_image} alt="" />
          <div className="topbar-user-text">
            <strong className="truncate">{user?.name || "Admin"}</strong>
            <span className="truncate">{user?.email || "Administrator"}</span>
          </div>
        </div>
        <button className="btn btn-outline btn-sm" onClick={onLogout}>
          <Icon name="logout" size={16} />
          <span className="hide-sm">Logout</span>
        </button>
      </div>
    </header>
  );
};

export default Topbar;
