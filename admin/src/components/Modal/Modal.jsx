import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Icon from "../Icon/Icon";
import "./Modal.css";

const Modal = ({ open, title, subtitle, onClose, children, footer, size = "md", busy = false }) => {
  const panelRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape" && !busy) closeRef.current?.();
    };
    window.addEventListener("keydown", onKey);
    panelRef.current?.querySelector("input, select, textarea, button:not(.modal-x)")?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, busy]);

  if (!open) return null;

  return createPortal(
    <div className="modal-root" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && !busy && onClose?.()}>
      <div className={`modal-panel modal-${size}`} role="dialog" aria-modal="true" aria-label={title} ref={panelRef}>
        <div className="modal-head">
          <div>
            <h3>{title}</h3>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button className="icon-btn sm modal-x" onClick={onClose} disabled={busy} aria-label="Close">
            <Icon name="x" />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>,
    document.body
  );
};

export default Modal;
