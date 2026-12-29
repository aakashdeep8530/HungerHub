import { NavLink } from "react-router-dom";
import Logo from "../Logo/Logo";
import { NAV_ITEMS } from "../../nav";
import Icon from "../Icon/Icon";

const Sidebar = ({ onClose }) => (
  <aside className="sidebar" aria-label="Main navigation">
    <div className="sidebar-brand">
      <Logo size={22} className="sidebar-logo" />
      <span className="badge badge-brand">Admin</span>
      <button className="icon-btn sm sidebar-close" onClick={onClose} aria-label="Close menu">
        <Icon name="x" />
      </button>
    </div>

    <nav className="sidebar-nav">
      <p className="sidebar-label">Menu</p>
      {NAV_ITEMS.map((item) => (
        <NavLink key={item.to} to={item.to} className="sidebar-link">
          <Icon name={item.icon} size={20} />
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>

    <div className="sidebar-foot">
      <div className="sidebar-tip">
        <Icon name="sparkles" size={18} />
        <p>Orders refresh automatically every 30 seconds.</p>
      </div>
    </div>
  </aside>
);

export default Sidebar;
