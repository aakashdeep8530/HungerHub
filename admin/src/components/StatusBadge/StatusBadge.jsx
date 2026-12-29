import { statusMeta } from "../../utils/constants";
import Icon from "../Icon/Icon";

export const StatusBadge = ({ status }) => {
  const meta = statusMeta(status);
  return (
    <span className={`badge ${meta.tone ? `badge-${meta.tone}` : ""}`}>
      <Icon name={meta.icon} size={13} strokeWidth={2.2} />
      {status}
    </span>
  );
};

export const PaymentBadge = ({ order }) => {
  if (order.paymentMethod === "cod") {
    return order.payment ? (
      <span className="badge badge-success">
        <Icon name="cash" size={13} strokeWidth={2.2} /> COD · Collected
      </span>
    ) : (
      <span className="badge badge-warning">
        <Icon name="cash" size={13} strokeWidth={2.2} /> COD · Pending
      </span>
    );
  }
  return order.payment ? (
    <span className="badge badge-success">
      <Icon name="card" size={13} strokeWidth={2.2} /> Paid online
    </span>
  ) : (
    <span className="badge badge-danger">
      <Icon name="card" size={13} strokeWidth={2.2} /> Unpaid
    </span>
  );
};
