import { useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import "./LoginPopup.css";
import { StoreContext } from "../../context/StoreContext";
import Icon from "../Icon/Icon";
import Logo from "../Logo/Logo";

const LoginPopup = () => {
  const { api, login, setShowLogin } = useContext(StoreContext);
  const [mode, setMode] = useState("Login");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({ name: "", email: "", password: "" });
  const close = () => setShowLogin(false);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setShowLogin(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [setShowLogin]);

  const onChange = (e) => setData((d) => ({ ...d, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const path = mode === "Login" ? "/api/user/login" : "/api/user/register";
      const payload = mode === "Login" ? { email: data.email, password: data.password } : data;
      const { data: res } = await api.post(path, payload);
      if (res.success) {
        await login(res.token, res.user);
        toast.success(mode === "Login" ? `Welcome back${res.user?.name ? `, ${res.user.name}` : ""}!` : "Account created — welcome!");
        close();
      } else toast.error(res.message);
    } catch {
      toast.error("Couldn't reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const isLogin = mode === "Login";

  return (
    <div className="login-overlay" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <form onSubmit={onSubmit} className="login-card card" role="dialog" aria-modal="true" aria-label={mode}>
        <button type="button" className="icon-btn login-close" onClick={close} aria-label="Close">
          <Icon name="x" />
        </button>
        <Logo size={22} className="login-logo" />
        <div>
          <h2>{isLogin ? "Welcome back" : "Create your account"}</h2>
          <p className="muted">{isLogin ? "Sign in to order, track and save favourites." : "It only takes a minute."}</p>
        </div>

        <div className="login-tabs" role="tablist">
          {["Login", "Sign Up"].map((m) => (
            <button key={m} type="button" role="tab" aria-selected={mode === m} className={mode === m ? "active" : ""} onClick={() => setMode(m)}>
              {m === "Login" ? "Sign in" : "Sign up"}
            </button>
          ))}
        </div>

        <div className="login-fields">
          {!isLogin && (
            <div className="field">
              <label htmlFor="lp-name">Name</label>
              <input id="lp-name" className="input" name="name" value={data.name} onChange={onChange} placeholder="Jane Doe" autoComplete="name" required />
            </div>
          )}
          <div className="field">
            <label htmlFor="lp-email">Email</label>
            <input id="lp-email" className="input" name="email" type="email" value={data.email} onChange={onChange} placeholder="you@example.com" autoComplete="email" required />
          </div>
          <div className="field">
            <label htmlFor="lp-pw">Password</label>
            <div className="pw-wrap">
              <input
                id="lp-pw"
                className="input"
                name="password"
                type={showPw ? "text" : "password"}
                value={data.password}
                onChange={onChange}
                placeholder={isLogin ? "Your password" : "At least 8 characters"}
                minLength={isLogin ? undefined : 8}
                autoComplete={isLogin ? "current-password" : "new-password"}
                required
              />
              <button type="button" className="pw-toggle" onClick={() => setShowPw((s) => !s)} aria-label={showPw ? "Hide password" : "Show password"}>
                <Icon name={showPw ? "eyeOff" : "eye"} size={18} />
              </button>
            </div>
          </div>
        </div>

        {!isLogin && (
          <label className="login-terms">
            <input type="checkbox" required />
            <span>I agree to the terms of use &amp; privacy policy.</span>
          </label>
        )}

        <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}>
          {loading ? <span className="spinner" /> : isLogin ? "Sign in" : "Create account"}
        </button>

        <p className="login-switch muted small">
          {isLogin ? "New to HungerHub? " : "Already have an account? "}
          <button type="button" onClick={() => setMode(isLogin ? "Sign Up" : "Login")}>
            {isLogin ? "Create an account" : "Sign in"}
          </button>
        </p>
      </form>
    </div>
  );
};

export default LoginPopup;
