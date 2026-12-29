import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { useStore } from "./context/store";
import Layout from "./components/Layout/Layout";
import Login from "./pages/Login/Login";
import Dashboard from "./pages/Dashboard/Dashboard";
import Add from "./pages/Add/Add";
import List from "./pages/List/List";
import Orders from "./pages/Orders/Orders";
import Coupons from "./pages/Coupons/Coupons";
import NotFound from "./pages/NotFound/NotFound";

const RequireAuth = ({ children }) => {
  const { isAuthed } = useStore();
  const location = useLocation();
  return isAuthed ? children : <Navigate to="/" replace state={{ from: location.pathname }} />;
};

// Logged-in admins skip the login screen (back to where they were headed, if anywhere).
const PublicOnly = ({ children }) => {
  const { isAuthed } = useStore();
  const from = useLocation().state?.from;
  return isAuthed ? <Navigate to={from && from !== "/" ? from : "/dashboard"} replace /> : children;
};

const App = () => {
  const { theme } = useStore();
  return (
    <>
      <ToastContainer position="bottom-right" autoClose={3000} newestOnTop theme={theme === "dark" ? "dark" : "light"} />
      <Routes>
        <Route
          path="/"
          element={
            <PublicOnly>
              <Login />
            </PublicOnly>
          }
        />
        <Route
          element={
            <RequireAuth>
              <Layout />
            </RequireAuth>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/add" element={<Add />} />
          <Route path="/list" element={<List />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/coupons" element={<Coupons />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
};

export default App;
