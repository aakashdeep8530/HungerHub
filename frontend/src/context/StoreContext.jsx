import axios from "axios";
import { createContext, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";

export const StoreContext = createContext(null);

const GUEST_CART_KEY = "guest_cart";
const THEME_KEY = "theme";

const readJSON = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

const StoreContextProvider = ({ children }) => {
  const url = import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";

  const [token, setTokenState] = useState(() => localStorage.getItem("token") || "");
  const [user, setUser] = useState(null);
  const [food_list, setFoodList] = useState([]);
  const [foodLoading, setFoodLoading] = useState(true);
  const [cartItems, setCartItems] = useState(() => (localStorage.getItem("token") ? {} : readJSON(GUEST_CART_KEY, {})));
  const [favorites, setFavorites] = useState([]);
  const [config, setConfig] = useState({ deliveryFee: 40, freeDeliveryThreshold: 499, stripeEnabled: false, categories: [] });
  const [coupon, setCoupon] = useState(null); // { code, discount }
  const [showLogin, setShowLogin] = useState(false);
  const [cartReady, setCartReady] = useState(() => !localStorage.getItem("token"));
  const [theme, setTheme] = useState(
    () => localStorage.getItem(THEME_KEY) || (window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light")
  );
  const tokenRef = useRef(token);
  tokenRef.current = token;

  // Shared axios instance: injects the token and logs out on 401.
  const api = useMemo(() => {
    const instance = axios.create({ baseURL: url });
    instance.interceptors.request.use((cfg) => {
      if (tokenRef.current) cfg.headers.token = tokenRef.current;
      return cfg;
    });
    instance.interceptors.response.use(
      (res) => res,
      (err) => {
        if (err.response?.status === 401 && tokenRef.current) {
          localStorage.removeItem("token");
          setTokenState("");
          setUser(null);
          toast.info("Your session expired. Please sign in again.");
        }
        return Promise.reject(err);
      }
    );
    return instance;
  }, [url]);

  // theme
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);
  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  // persist guest cart
  useEffect(() => {
    if (!token) localStorage.setItem(GUEST_CART_KEY, JSON.stringify(cartItems));
  }, [cartItems, token]);

  const fetchFoodList = useCallback(async () => {
    try {
      const { data } = await api.get("/api/food/list");
      if (data.success) setFoodList(data.data);
    } catch {
      toast.error("Couldn't load the menu. Is the server running?");
    } finally {
      setFoodLoading(false);
    }
  }, [api]);

  const loadUserData = useCallback(async () => {
    try {
      const [cart, profile] = await Promise.all([api.post("/api/cart/get", {}), api.get("/api/user/profile")]);
      if (cart.data.success) setCartItems(cart.data.cartData || {});
      if (profile.data.success) {
        setUser(profile.data.data);
        setFavorites(profile.data.data.favorites || []);
      }
    } catch {
      /* handled by interceptor */
    } finally {
      setCartReady(true);
    }
  }, [api]);

  useEffect(() => {
    fetchFoodList();
    api.get("/api/config").then(({ data }) => data.success && setConfig(data.data)).catch(() => {});
  }, [api, fetchFoodList]);

  useEffect(() => {
    if (token) loadUserData();
    else {
      setCartReady(true);
      setUser(null);
      setFavorites([]);
    }
  }, [token, loadUserData]);

  // Called by the login popup. Merges any guest cart into the account.
  const login = async (newToken, profile) => {
    localStorage.setItem("token", newToken);
    tokenRef.current = newToken;
    const guest = readJSON(GUEST_CART_KEY, {});
    if (Object.keys(guest).length) {
      try {
        await api.post("/api/cart/merge", { cartData: guest });
      } catch {
        /* ignore */
      }
      localStorage.removeItem(GUEST_CART_KEY);
    }
    if (profile) setUser(profile);
    setTokenState(newToken);
  };

  const logout = () => {
    localStorage.removeItem("token");
    setTokenState("");
    setUser(null);
    setCartItems({});
    setFavorites([]);
    setCoupon(null);
    toast.success("Signed out");
  };

  const syncCart = async (path, itemId) => {
    if (!tokenRef.current) return;
    try {
      const { data } = await api.post(path, { itemId });
      if (!data.success) toast.error(data.message || "Something went wrong");
    } catch {
      toast.error("Couldn't update your cart");
    }
  };

  const addToCart = (itemId, silent = false) => {
    setCartItems((prev) => ({ ...prev, [itemId]: (prev[itemId] || 0) + 1 }));
    if (!silent && !cartItems[itemId]) {
      const item = food_list.find((f) => f._id === itemId);
      toast.success(`${item ? item.name : "Item"} added to cart`, { autoClose: 1500 });
    }
    return syncCart("/api/cart/add", itemId);
  };

  const removeFromCart = (itemId) => {
    setCartItems((prev) => {
      const next = { ...prev };
      if (next[itemId] > 1) next[itemId] -= 1;
      else delete next[itemId];
      return next;
    });
    return syncCart("/api/cart/remove", itemId);
  };

  const deleteFromCart = (itemId) => {
    setCartItems((prev) => {
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
    return syncCart("/api/cart/delete", itemId);
  };

  const clearCart = async (remote = true) => {
    setCartItems({});
    setCoupon(null);
    if (remote && tokenRef.current) await api.post("/api/cart/clear", {}).catch(() => {});
  };

  const cartLines = useMemo(
    () =>
      Object.entries(cartItems)
        .filter(([, q]) => q > 0)
        .map(([id, quantity]) => ({ item: food_list.find((f) => f._id === id), quantity }))
        .filter((l) => l.item),
    [cartItems, food_list]
  );

  const getTotalCartAmount = () =>
    Math.round(cartLines.reduce((sum, l) => sum + l.item.price * l.quantity, 0) * 100) / 100;
  const getTotalCartItems = () => cartLines.reduce((sum, l) => sum + l.quantity, 0);
  const getDeliveryFee = (subtotal = getTotalCartAmount()) =>
    subtotal <= 0 || (config.freeDeliveryThreshold > 0 && subtotal >= config.freeDeliveryThreshold) ? 0 : config.deliveryFee;

  // re-validate an applied coupon whenever the subtotal changes
  const subtotal = getTotalCartAmount();
  useEffect(() => {
    if (!coupon) return;
    if (subtotal === 0) return setCoupon(null);
    api
      .post("/api/coupon/validate", { code: coupon.code, subtotal })
      .then(({ data }) => {
        if (data.success) {
          if (data.data.discount !== coupon.discount) setCoupon(data.data);
        } else {
          setCoupon(null);
          toast.info(data.message);
        }
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal]);

  const applyCoupon = async (code) => {
    const { data } = await api.post("/api/coupon/validate", { code, subtotal: getTotalCartAmount() });
    if (data.success) {
      setCoupon(data.data);
      toast.success(data.message);
    } else toast.error(data.message);
    return data.success;
  };

  const requireLogin = (message = "Please sign in to continue") => {
    if (tokenRef.current) return true;
    toast.info(message);
    setShowLogin(true);
    return false;
  };

  const toggleFavorite = async (itemId) => {
    if (!requireLogin("Sign in to save your favourites")) return;
    setFavorites((prev) => (prev.includes(itemId) ? prev.filter((f) => f !== itemId) : [...prev, itemId]));
    try {
      const { data } = await api.post("/api/user/favorite", { itemId });
      if (data.success) {
        setFavorites(data.favorites);
        toast.success(data.message, { autoClose: 1500 });
      }
    } catch {
      toast.error("Couldn't update favourites");
    }
  };

  // replace a dish in the list (e.g. after a new review changes its rating)
  const updateFood = (food) => setFoodList((list) => list.map((f) => (f._id === food._id ? food : f)));

  const contextValue = {
    url,
    api,
    food_list,
    foodLoading,
    fetchFoodList,
    updateFood,
    cartItems,
    setCartItems,
    cartLines,
    cartReady,
    addToCart,
    removeFromCart,
    deleteFromCart,
    clearCart,
    getTotalCartAmount,
    getTotalCartItems,
    getDeliveryFee,
    coupon,
    setCoupon,
    applyCoupon,
    config,
    token,
    user,
    setUser,
    login,
    logout,
    showLogin,
    setShowLogin,
    requireLogin,
    favorites,
    toggleFavorite,
    theme,
    toggleTheme,
  };

  return <StoreContext.Provider value={contextValue}>{children}</StoreContext.Provider>;
};

export default StoreContextProvider;
