import { useEffect, useState } from "react";
import Icon from "../Icon/Icon";

const BackToTop = () => {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 700);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <button
      className="icon-btn"
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      style={{
        position: "fixed",
        right: 20,
        bottom: 20,
        zIndex: 40,
        width: 48,
        height: 48,
        background: "var(--text)",
        color: "var(--bg)",
        boxShadow: "var(--shadow-lg)",
        opacity: show ? 1 : 0,
        transform: show ? "none" : "translateY(16px)",
        pointerEvents: show ? "auto" : "none",
        transition: "all .3s var(--ease)",
      }}
    >
      <Icon name="arrowUp" />
    </button>
  );
};

export default BackToTop;
