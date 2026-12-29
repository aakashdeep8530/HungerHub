import axios from "axios";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";
import { url } from "../assets/assets";
import { DEFAULT_CATEGORIES, DEFAULT_ORDER_STATUSES } from "../utils/constants";
import { StoreContext } from "./store";


const TOKEN_KEY = "admin_token";
const USER_KEY = "admin_user";
const THEME_KEY = "admin_theme";

// Reads the session, migrating the legacy `token` + `admin="true"` keys once.
const readInitialToken = () => {
  const current = localStorage.getItem(TOKEN_KEY);
  if (current) return current;
  const legacy = localStorage.getItem("token");
  const legacyAdmin = localStorage.getItem("admin");
  if (legacy && legacyAdmin === "true") {
    localStorage.setItem(TOKEN_KEY, legacy);
    localStorage.removeItem("token");
    localStorage.removeItem("admin");
    return legacy;
  }
  return "";
};

const readJSON = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || null;
  } catch {
    return null;
  }
};

const readInitialTheme = () =>
  localStorage.getItem(THEME_KEY) ||
  (window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light");

const StoreContextProvider = ({ children }) => {
  const [token, setToken] = useState(readInitialToken);
  const [user, setUser] = useState(() => readJSON(USER_KEY));
  const [theme, setTheme] = useState(readInitialTheme);
  const [config, setConfig] = useState({ categories: DEFAULT_CATEGORIES, orderStatuses: DEFAULT_ORDER_STATUSES });

  const tokenRef = useRef(token);
  tokenRef.current = token;

  const logout = useCallback((reason) => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken("");
    setUser(null);
    if (reason) toast.info(reason, { toastId: "session" });
  }, []);

  const logoutRef = useRef(logout);
  logoutRef.current = logout;

  // One shared axios instance: injects the token, unwraps `{success:false}`
  // into rejections and ends the session on 401/403.
  const api = useMemo(() => {
    const instance = axios.create({ baseURL: url });
    instance.interceptors.request.use((cfg) => {
      if (tokenRef.current) cfg.headers.token = tokenRef.current;
      return cfg;
    });
    instance.interceptors.response.use(
      (res) => {
        if (res.data && res.data.success === false) {
          const err = new Error(res.data.message || "Request failed");
          err.response = res;
          return Promise.reject(err);
        }
        return res;
      },
      (err) => {
        const status = err.response?.status;
        if (status === 401 || status === 403) err.sessionEnded = true;
        if ((status === 401 || status === 403) && tokenRef.current) {
          logoutRef.current(status === 401 ? "Your session expired. Please sign in again." : "You are not an admin");
        }
        return Promise.reject(err);
      }
    );
    return instance;
  }, []);

  const login = useCallback((newToken, newUser) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    localStorage.setItem(USER_KEY, JSON.stringify(newUser || {}));
    setToken(newToken);
    setUser(newUser || null);
  }, []);

  const toggleTheme = useCallback(() => setTheme((t) => (t === "dark" ? "light" : "dark")), []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    api
      .get("/api/config")
      .then(({ data }) =>
        setConfig((c) => ({
          categories: data.data?.categories?.length ? data.data.categories : c.categories,
          orderStatuses: data.data?.orderStatuses?.length ? data.data.orderStatuses : c.orderStatuses,
        }))
      )
      .catch(() => {});
  }, [api]);

  const value = useMemo(
    () => ({ token, user, isAuthed: Boolean(token), login, logout, api, theme, toggleTheme, config }),
    [token, user, login, logout, api, theme, toggleTheme, config]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export default StoreContextProvider;
