import { useContext, useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import "./Navbar.css";
import Logo from "../Logo/Logo";
import { StoreContext } from "../../context/StoreContext";
import Icon from "../Icon/Icon";
import SearchOverlay from "../SearchOverlay/SearchOverlay";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/menu", label: "Menu" },
  { to: "/#offers", label: "Offers", section: "offers" },
  { to: "/#app-download", label: "Mobile app", section: "app-download" },
  { to: "#footer", label: "Contact", section: "footer", anyPage: true },
];

const Navbar = () => {
  const { token, user, logout, getTotalCartItems, setShowLogin, theme, toggleTheme, favorites } =
    useContext(StoreContext);
  const [scrolled, setScrolled] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const profileRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const count = getTotalCartItems();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setDrawer(false);
    setProfileOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    const onClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
  }, [drawer]);

  const onLogout = () => {
    logout();
    navigate("/");
  };

  // Smooth-scroll to a home-page section, navigating home first when needed.
  const goToSection = (e, l) => {
    e.preventDefault();
    setDrawer(false);
    const scroll = () => document.getElementById(l.section)?.scrollIntoView({ behavior: "smooth" });
    if (l.anyPage || location.pathname === "/") scroll();
    else {
      navigate("/");
      setTimeout(scroll, 350);
    }
  };

  const renderLink = (l) =>
    l.section ? (
      <a key={l.label} href={l.to} className="nav-link" onClick={(e) => goToSection(e, l)}>
        {l.label}
      </a>
    ) : (
      <NavLink key={l.label} to={l.to} end={l.end} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
        {l.label}
      </NavLink>
    );

  return (
    <>
      <header className={`navbar ${scrolled ? "scrolled" : ""}`}>
        <div className="container navbar-inner">
          <button className="icon-btn nav-burger" onClick={() => setDrawer(true)} aria-label="Open menu">
            <Icon name="menu" size={22} />
          </button>
          <Link to="/" className="nav-logo" aria-label="HungerHub home">
            <Logo size={24} />
          </Link>

          <nav className="nav-links">{links.map(renderLink)}</nav>

          <div className="nav-actions">
            <button className="nav-search" onClick={() => setSearchOpen(true)} aria-label="Search dishes">
              <Icon name="search" size={18} />
              <span>Search dishes…</span>
              <kbd>⌘K</kbd>
            </button>
            <button className="icon-btn nav-search-icon" onClick={() => setSearchOpen(true)} aria-label="Search">
              <Icon name="search" />
            </button>
            <button className="icon-btn" onClick={toggleTheme} aria-label="Toggle dark mode">
              <Icon name={theme === "dark" ? "sun" : "moon"} />
            </button>
            <Link to="/cart" className="icon-btn" aria-label={`Cart, ${count} items`}>
              <Icon name="bag" size={22} />
              {count > 0 && (
                <span key={count} className="nav-count">
                  {count > 99 ? "99+" : count}
                </span>
              )}
            </Link>

            {!token ? (
              <button className="btn btn-primary btn-sm nav-signin" onClick={() => setShowLogin(true)}>
                Sign in
              </button>
            ) : (
              <div className="nav-profile" ref={profileRef}>
                <button className="nav-avatar" onClick={() => setProfileOpen((o) => !o)} aria-label="Account menu">
                  {user?.name ? user.name.charAt(0).toUpperCase() : <Icon name="user" size={18} />}
                </button>
                {profileOpen && (
                  <div className="nav-dropdown card">
                    <div className="nav-dropdown-head">
                      <strong>{user?.name || "My account"}</strong>
                      <span className="muted small">{user?.email}</span>
                    </div>
                    <hr className="divider" />
                    <Link to="/profile">
                      <Icon name="user" size={18} /> Profile
                    </Link>
                    <Link to="/myorders">
                      <Icon name="package" size={18} /> My orders
                    </Link>
                    <Link to="/favorites">
                      <Icon name="heart" size={18} /> Favourites
                      {favorites.length > 0 && <span className="badge badge-brand">{favorites.length}</span>}
                    </Link>
                    <hr className="divider" />
                    <button onClick={onLogout}>
                      <Icon name="logout" size={18} /> Sign out
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* mobile drawer */}
      <div className={`drawer-backdrop ${drawer ? "open" : ""}`} onClick={() => setDrawer(false)} />
      <aside className={`drawer ${drawer ? "open" : ""}`} aria-hidden={!drawer}>
        <div className="drawer-head">
          <Logo size={22} />
          <button className="icon-btn" onClick={() => setDrawer(false)} aria-label="Close menu">
            <Icon name="x" />
          </button>
        </div>
        <nav className="drawer-links">
          {links.map(renderLink)}
          {token && (
            <>
              <hr className="divider" />
              <NavLink to="/profile" className="nav-link">Profile</NavLink>
              <NavLink to="/myorders" className="nav-link">My orders</NavLink>
              <NavLink to="/favorites" className="nav-link">Favourites</NavLink>
            </>
          )}
        </nav>
        <div className="drawer-foot">
          {token ? (
            <button className="btn btn-outline btn-block" onClick={onLogout}>
              <Icon name="logout" size={18} /> Sign out
            </button>
          ) : (
            <button
              className="btn btn-primary btn-block"
              onClick={() => {
                setDrawer(false);
                setShowLogin(true);
              }}
            >
              Sign in
            </button>
          )}
        </div>
      </aside>

      {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} />}
    </>
  );
};

export default Navbar;
