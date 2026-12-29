import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import "./Layout.css";

const Layout = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { pathname } = useLocation();

  // Close the mobile drawer whenever the route changes.
  useEffect(() => setDrawerOpen(false), [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e) => e.key === "Escape" && setDrawerOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  return (
    <div className={`shell ${drawerOpen ? "drawer-open" : ""}`}>
      <Sidebar onClose={() => setDrawerOpen(false)} />
      <div className="shell-backdrop" onClick={() => setDrawerOpen(false)} aria-hidden="true" />
      <div className="shell-main">
        <Topbar onMenu={() => setDrawerOpen(true)} />
        <main className="shell-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
