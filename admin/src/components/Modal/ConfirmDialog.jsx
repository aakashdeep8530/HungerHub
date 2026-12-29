import Icon from "../Icon/Icon";
import Modal from "./Modal";

const ConfirmDialog = ({ open, title, message, confirmLabel = "Confirm", onConfirm, onCancel, busy = false, danger = true }) => (
  <Modal
    open={open}
    title={title}
    onClose={onCancel}
    size="sm"
    busy={busy}
    footer={
      <>
        <button className="btn btn-ghost" onClick={onCancel} disabled={busy}>
          Cancel
        </button>
        <button className={`btn ${danger ? "btn-danger-solid" : "btn-primary"}`} onClick={onConfirm} disabled={busy}>
          {busy ? <span className="spinner" style={{ width: 18, height: 18 }} /> : <Icon name={danger ? "trash" : "check"} size={18} />}
          {confirmLabel}
        </button>
      </>
    }
  >
    <div className="confirm-body">
      <div className={`confirm-icon ${danger ? "danger" : ""}`}>
        <Icon name="alert" size={26} />
      </div>
      <p>{message}</p>
    </div>
  </Modal>
);

export default ConfirmDialog;
