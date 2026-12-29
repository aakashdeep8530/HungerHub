import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import "./Profile.css";
import { StoreContext } from "../../context/StoreContext";
import Icon from "../../components/Icon/Icon";

const ADDRESS_FIELDS = [
  ["street", "Street address"],
  ["city", "City"],
  ["state", "State / Province"],
  ["zipcode", "ZIP / Postal code"],
  ["country", "Country"],
];

const Profile = () => {
  const { api, token, user, setUser, setShowLogin, favorites } = useContext(StoreContext);
  const [form, setForm] = useState({ name: "", phone: "", address: {} });
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "" });
  const [saving, setSaving] = useState(false);
  const [orderCount, setOrderCount] = useState(null);

  useEffect(() => {
    if (user) setForm({ name: user.name || "", phone: user.phone || "", address: user.address || {} });
  }, [user]);

  useEffect(() => {
    if (!token) return;
    api
      .post("/api/order/userorders", {})
      .then(({ data }) => data.success && setOrderCount(data.data.length))
      .catch(() => {});
  }, [api, token]);

  if (!token) {
    return (
      <div className="container page">
        <div className="empty">
          <div className="empty-icon">
            <Icon name="user" size={36} />
          </div>
          <h3>Sign in to view your profile</h3>
          <button className="btn btn-primary" onClick={() => setShowLogin(true)}>
            Sign in
          </button>
        </div>
      </div>
    );
  }

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.post("/api/user/profile", form);
      if (data.success) {
        setUser(data.data);
        toast.success("Profile saved");
      } else toast.error(data.message);
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    const { data } = await api.post("/api/user/password", pw);
    if (data.success) {
      toast.success(data.message);
      setPw({ currentPassword: "", newPassword: "" });
    } else toast.error(data.message);
  };

  const setAddr = (k, v) => setForm((f) => ({ ...f, address: { ...f.address, [k]: v } }));

  return (
    <div className="container page">
      <div className="profile-hero card">
        <div className="profile-avatar">{user?.name?.charAt(0).toUpperCase() || "?"}</div>
        <div className="profile-id">
          <h1>{user?.name || "…"}</h1>
          <span className="muted">{user?.email}</span>
          {user?.createdAt && (
            <span className="small muted">Member since {new Date(user.createdAt).toLocaleDateString(undefined, { month: "long", year: "numeric" })}</span>
          )}
        </div>
        <div className="profile-stats">
          <Link to="/myorders">
            <strong>{orderCount ?? "–"}</strong>
            <span>Orders</span>
          </Link>
          <Link to="/favorites">
            <strong>{favorites.length}</strong>
            <span>Favourites</span>
          </Link>
        </div>
      </div>

      <div className="profile-grid">
        <form className="card profile-block" onSubmit={saveProfile}>
          <h2>Personal details</h2>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="pf-name">Full name</label>
              <input id="pf-name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="field">
              <label htmlFor="pf-phone">Phone</label>
              <input id="pf-phone" className="input" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
          </div>
          <h3>
            <Icon name="mapPin" size={18} /> Saved delivery address
          </h3>
          <div className="field">
            <label htmlFor="pf-street">Street address</label>
            <input id="pf-street" className="input" value={form.address.street || ""} onChange={(e) => setAddr("street", e.target.value)} />
          </div>
          <div className="grid-2">
            {ADDRESS_FIELDS.slice(1).map(([k, label]) => (
              <div key={k} className="field">
                <label htmlFor={`pf-${k}`}>{label}</label>
                <input id={`pf-${k}`} className="input" value={form.address[k] || ""} onChange={(e) => setAddr(k, e.target.value)} />
              </div>
            ))}
          </div>
          <button className="btn btn-primary" disabled={saving} style={{ alignSelf: "flex-start" }}>
            {saving ? <span className="spinner" style={{ width: 18, height: 18 }} /> : "Save changes"}
          </button>
        </form>

        <form className="card profile-block" onSubmit={changePassword}>
          <h2>Change password</h2>
          <div className="field">
            <label htmlFor="pf-cur">Current password</label>
            <input id="pf-cur" className="input" type="password" autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} required />
          </div>
          <div className="field">
            <label htmlFor="pf-new">New password</label>
            <input id="pf-new" className="input" type="password" autoComplete="new-password" minLength={8} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required />
          </div>
          <button className="btn btn-outline" style={{ alignSelf: "flex-start" }}>
            Update password
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
