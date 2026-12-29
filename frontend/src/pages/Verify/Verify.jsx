import { useContext, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import "./Verify.css";
import { StoreContext } from "../../context/StoreContext";

const Verify = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get("orderId");
  const { api, clearCart } = useContext(StoreContext);
  const navigate = useNavigate();
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return; // avoid double-verify in StrictMode
    ran.current = true;
    (async () => {
      try {
        const { data } = await api.post("/api/order/verify", { orderId });
        if (data.success) {
          await clearCart(false);
          toast.success("Payment received — your order is on its way!");
          navigate(`/myorders?placed=${orderId}`, { replace: true });
        } else {
          toast.error(data.message || "Payment was not completed");
          navigate("/cart", { replace: true });
        }
      } catch {
        toast.error("Couldn't verify your payment");
        navigate("/", { replace: true });
      }
    })();
  }, [api, orderId, navigate, clearCart]);

  return (
    <div className="verify">
      <div className="spinner" />
      <p>Confirming your payment…</p>
    </div>
  );
};

export default Verify;
