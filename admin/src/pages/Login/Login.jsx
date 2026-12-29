import { useState } from "react";
import { toast } from "react-toastify";
import Icon from "../../components/Icon/Icon";
import Logo from "../../components/Logo/Logo";
import { useStore } from "../../context/store";
import { errorMessage } from "../../utils/format";
import "./Login.css";

const FEATURES = [
  { icon: "chart", text: "Live revenue & order insights" },
  { icon: "package", text: "Manage orders in real time" },
  { icon: "tag", text: "Run promo codes & discounts" },
];

const Login = () => {
  const { api, login, theme, toggleTheme } = useStore();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setError("");
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { data } = await api.post("/api/user/login", { email: form.email.trim(), password: form.password });
      if (data.role !== "admin") {
        setError("You are not an admin");
        toast.error("You are not an admin");
        return;
      }
      login(data.token, data.user);
      toast.success(`Welcome back${data.user?.name ? `, ${data.user.name}` : ""}!`);
    } catch (err) {
      setError(errorMessage(err, "Unable to sign in"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login">
      <section className="login-hero" aria-hidden="true">
        <div className="login-hero-inner">
          <Logo size={30} className="login-hero-logo on-brand" />
          <h2>Run your kitchen from one beautiful dashboard.</h2>
          <ul>
            {FEATURES.map((f) => (
              <li key={f.text}>
                <span>
                  <Icon name={f.icon} size={18} />
                </span>
                {f.text}
              </li>
            ))}
          </ul>
        </div>
        <div className="login-blob one" />
        <div className="login-blob two" />
      </section>

      <section className="login-panel">
        <button className="icon-btn login-theme" onClick={toggleTheme} aria-label="Toggle dark mode">
          <Icon name={theme === "dark" ? "sun" : "moon"} />
        </button>
        <form className="login-form" onSubmit={onSubmit}>
          <Logo size={24} className="login-form-logo" />
          <div>
            <span className="eyebrow">
              <Icon name="lock" size={14} /> Admin portal
            </span>
            <h1>Welcome back</h1>
            <p className="muted">Sign in with your administrator account to continue.</p>
          </div>

          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              className="input"
              placeholder="admin@example.com"
              autoComplete="username"
              value={form.email}
              onChange={onChange}
              required
              autoFocus
            />
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <div className="login-password">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                className="input"
                placeholder="••••••••"
                autoComplete="current-password"
                value={form.password}
                onChange={onChange}
                required
              />
              <button
                type="button"
                className="icon-btn sm"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                <Icon name={showPassword ? "eyeOff" : "eye"} size={18} />
              </button>
            </div>
          </div>

          {error && (
            <div className="login-error" role="alert">
              <Icon name="alert" size={18} /> {error}
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}>
            {loading ? <span className="spinner" /> : <Icon name="arrowRight" size={18} />}
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </section>
    </div>
  );
};

export default Login;
