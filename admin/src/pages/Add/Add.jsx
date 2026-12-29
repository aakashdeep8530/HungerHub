import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import FoodForm from "../../components/FoodForm/FoodForm";
import Icon from "../../components/Icon/Icon";
import { useStore } from "../../context/store";
import { toastError } from "../../utils/format";
import { toFormData } from "../../utils/formData";

const Add = () => {
  const { api } = useStore();

  const onSubmit = async ({ values, image }) => {
    try {
      const { data } = await api.post("/api/food/add", toFormData({ ...values, price: Number(values.price) }, image));
      toast.success(data.message || "Item added");
      return true;
    } catch (err) {
      toastError(err, "Could not add item");
      return false;
    }
  };

  return (
    <div className="admin-page">
      <div className="page-head">
        <div>
          <h2>Add a new dish</h2>
          <p>Fill in the details below — the preview shows how customers will see it.</p>
        </div>
        <Link to="/list" className="btn btn-outline btn-sm">
          <Icon name="grid" size={16} /> View menu
        </Link>
      </div>
      <div className="card card-pad">
        <FoodForm onSubmit={onSubmit} submitLabel="Add item" showPreview />
      </div>
    </div>
  );
};

export default Add;
