import "./Switch.css";

const Switch = ({ checked, onChange, label, hint, disabled = false, id, hideLabel = false }) => (
  <label className={`switch ${disabled ? "is-disabled" : ""}`} htmlFor={id}>
    <input
      id={id}
      type="checkbox"
      role="switch"
      checked={checked}
      disabled={disabled}
      onChange={(e) => onChange?.(e.target.checked)}
      aria-label={hideLabel ? label : undefined}
    />
    <span className="switch-track" aria-hidden="true">
      <span className="switch-thumb" />
    </span>
    {!hideLabel && (label || hint) && (
      <span className="switch-text">
        {label && <span className="switch-label">{label}</span>}
        {hint && <span className="switch-hint">{hint}</span>}
      </span>
    )}
  </label>
);

export default Switch;
