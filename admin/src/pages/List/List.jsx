import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import EmptyState from "../../components/EmptyState/EmptyState";
import FoodForm from "../../components/FoodForm/FoodForm";
import Icon from "../../components/Icon/Icon";
import ConfirmDialog from "../../components/Modal/ConfirmDialog";
import Modal from "../../components/Modal/Modal";
import Switch from "../../components/Switch/Switch";
import { useStore } from "../../context/store";
import { toastError, imageUrl, money } from "../../utils/format";
import { toFormData } from "../../utils/formData";
import "./List.css";

const SORTS = {
  newest: { label: "Newest first", fn: (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0) },
  name: { label: "Name (A–Z)", fn: (a, b) => a.name.localeCompare(b.name) },
  priceAsc: { label: "Price: low to high", fn: (a, b) => a.price - b.price },
  priceDesc: { label: "Price: high to low", fn: (a, b) => b.price - a.price },
  rating: { label: "Top rated", fn: (a, b) => (b.rating || 0) - (a.rating || 0) },
};

const AVAILABILITY = [
  { key: "all", label: "All" },
  { key: "available", label: "Available" },
  { key: "soldout", label: "Sold out" },
];

const Rating = ({ value = 0, count = 0 }) =>
  count ? (
    <span className="rating">
      <Icon name="star" size={14} fill="currentColor" strokeWidth={0} />
      {Number(value).toFixed(1)}
      <span className="text-3">({count})</span>
    </span>
  ) : (
    <span className="text-3 small">No reviews</span>
  );

const SkeletonRows = () =>
  Array.from({ length: 6 }, (_, i) => (
    <tr key={i}>
      <td colSpan={6}>
        <div className="row">
          <div className="skeleton thumb" />
          <div className="stack" style={{ flex: 1, gap: 8 }}>
            <div className="skeleton" style={{ height: 14, width: "40%" }} />
            <div className="skeleton" style={{ height: 12, width: "65%" }} />
          </div>
        </div>
      </td>
    </tr>
  ));

const List = () => {
  const { api, config } = useStore();
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [availability, setAvailability] = useState("all");
  const [sort, setSort] = useState("newest");
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busyDelete, setBusyDelete] = useState(false);
  const [toggling, setToggling] = useState({});

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/api/food/list");
      setFoods(data.data || []);
    } catch (err) {
      toastError(err, "Could not load menu");
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    load();
  }, [load]);

  const replaceFood = (food) => setFoods((list) => list.map((f) => (f._id === food._id ? { ...f, ...food } : f)));

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return foods
      .filter((f) => category === "All" || f.category === category)
      .filter((f) => availability === "all" || (availability === "available" ? f.isAvailable !== false : f.isAvailable === false))
      .filter((f) => !q || f.name.toLowerCase().includes(q) || f.description?.toLowerCase().includes(q))
      .sort(SORTS[sort].fn);
  }, [foods, query, category, availability, sort]);

  const soldOutCount = foods.filter((f) => f.isAvailable === false).length;

  const toggleAvailability = async (food, isAvailable) => {
    replaceFood({ ...food, isAvailable });
    setToggling((t) => ({ ...t, [food._id]: true }));
    try {
      await api.post("/api/food/update", { id: food._id, isAvailable });
      toast.success(`${food.name} is now ${isAvailable ? "available" : "sold out"}`);
    } catch (err) {
      replaceFood({ ...food, isAvailable: !isAvailable });
      toastError(err, "Could not update availability");
    } finally {
      setToggling((t) => ({ ...t, [food._id]: false }));
    }
  };

  const saveEdit = async ({ changed, image }) => {
    if (!Object.keys(changed).length && !image) {
      toast.info("No changes to save");
      setEditing(null);
      return true;
    }
    const fields = changed.price !== undefined ? { ...changed, price: Number(changed.price) } : changed;
    try {
      const { data } = await api.post("/api/food/update", toFormData(fields, image, editing._id));
      replaceFood(data.data || { _id: editing._id, ...fields });
      toast.success(data.message || "Item updated");
      setEditing(null);
      return true;
    } catch (err) {
      toastError(err, "Could not update item");
      return false;
    }
  };

  const confirmDelete = async () => {
    setBusyDelete(true);
    try {
      const { data } = await api.post("/api/food/remove", { id: deleting._id });
      setFoods((list) => list.filter((f) => f._id !== deleting._id));
      toast.success(data.message || "Item removed");
      setDeleting(null);
    } catch (err) {
      toastError(err, "Could not delete item");
    } finally {
      setBusyDelete(false);
    }
  };

  const resetFilters = () => {
    setQuery("");
    setCategory("All");
    setAvailability("all");
  };

  return (
    <div className="admin-page">
      <div className="page-head">
        <div>
          <h2>Menu items</h2>
          <p>
            {foods.length} dishes · {soldOutCount} sold out
          </p>
        </div>
        <Link to="/add" className="btn btn-primary btn-sm">
          <Icon name="plus" size={16} /> Add item
        </Link>
      </div>

      <div className="card">
        <div className="list-toolbar">
          <div className="toolbar">
            <div className="search-box">
              <Icon name="search" size={18} />
              <input
                className="input"
                type="search"
                placeholder="Search dishes…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search dishes"
              />
            </div>
            <select className="select" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
              <option value="All">All categories</option>
              {config.categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select className="select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
              {Object.entries(SORTS).map(([k, s]) => (
                <option key={k} value={k}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div className="row list-subbar">
            <div className="chip-row">
              {AVAILABILITY.map((a) => (
                <button key={a.key} className={`chip ${availability === a.key ? "active" : ""}`} onClick={() => setAvailability(a.key)}>
                  {a.label}
                </button>
              ))}
            </div>
            <span className="text-3 small">
              Showing {visible.length} of {foods.length}
            </span>
          </div>
        </div>

        {!loading && visible.length === 0 ? (
          <EmptyState
            icon={foods.length ? "search" : "grid"}
            title={foods.length ? "No dishes match" : "Your menu is empty"}
            action={
              foods.length ? (
                <button className="btn btn-outline" onClick={resetFilters}>
                  Clear filters
                </button>
              ) : (
                <Link to="/add" className="btn btn-primary">
                  <Icon name="plus" size={18} /> Add your first dish
                </Link>
              )
            }
          >
            {foods.length ? "Try a different search or clear the filters." : "Add dishes so customers can start ordering."}
          </EmptyState>
        ) : (
          <div className="table-wrap">
            <table className="data-table food-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Category</th>
                  <th className="num">Price</th>
                  <th>Rating</th>
                  <th>Available</th>
                  <th className="num">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <SkeletonRows />
                ) : (
                  visible.map((f) => (
                    <tr key={f._id} className={f.isAvailable === false ? "is-soldout" : ""}>
                      <td className="cell-main">
                        <div className="row food-cell">
                          <img className="thumb" src={imageUrl(f.image)} alt="" loading="lazy" />
                          <div className="stack">
                            <div className="row" style={{ gap: 8 }}>
                              <span className={`diet ${f.isVeg ? "veg" : "nonveg"}`} title={f.isVeg ? "Vegetarian" : "Non-vegetarian"} />
                              <strong className="truncate">{f.name}</strong>
                              {f.isBestseller && (
                                <span className="badge badge-brand">
                                  <Icon name="fire" size={12} /> Bestseller
                                </span>
                              )}
                            </div>
                            <span className="food-desc text-3 small">{f.description}</span>
                          </div>
                        </div>
                      </td>
                      <td data-label="Category">
                        <span className="badge">{f.category}</span>
                      </td>
                      <td data-label="Price" className="num text-strong">
                        {money(f.price)}
                      </td>
                      <td data-label="Rating">
                        <Rating value={f.rating} count={f.numReviews} />
                      </td>
                      <td data-label="Available">
                        <Switch
                          checked={f.isAvailable !== false}
                          disabled={toggling[f._id]}
                          onChange={(v) => toggleAvailability(f, v)}
                          label={`${f.name} available`}
                          hideLabel
                        />
                      </td>
                      <td data-label="Actions" className="num">
                        <div className="row-actions">
                          <button className="icon-btn sm brand" onClick={() => setEditing(f)} aria-label={`Edit ${f.name}`} title="Edit">
                            <Icon name="edit" size={18} />
                          </button>
                          <button className="icon-btn sm danger" onClick={() => setDeleting(f)} aria-label={`Delete ${f.name}`} title="Delete">
                            <Icon name="trash" size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={Boolean(editing)} title="Edit dish" subtitle={editing?.name} onClose={() => setEditing(null)} size="lg">
        {editing && (
          <FoodForm key={editing._id} initial={editing} variant="modal" onSubmit={saveEdit} onCancel={() => setEditing(null)} submitLabel="Save changes" />
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this dish?"
        message={
          <>
            <strong>{deleting?.name}</strong> and its reviews will be permanently removed from the menu. This can&apos;t be undone.
          </>
        }
        confirmLabel="Delete"
        busy={busyDelete}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
};

export default List;
