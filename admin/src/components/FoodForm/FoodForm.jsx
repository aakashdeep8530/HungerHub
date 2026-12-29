import { useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "../../context/store";
import { imageUrl, money } from "../../utils/format";
import Icon from "../Icon/Icon";
import Switch from "../Switch/Switch";
import "./FoodForm.css";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // matches the backend multer limit

const toValues = (food, fallbackCategory) => ({
  name: food?.name || "",
  description: food?.description || "",
  price: food?.price !== undefined ? String(food.price) : "",
  category: food?.category || fallbackCategory,
  isVeg: Boolean(food?.isVeg),
  isBestseller: Boolean(food?.isBestseller),
  isAvailable: food ? food.isAvailable !== false : true,
});

// Image picker with click-to-browse and drag & drop.
const ImageDrop = ({ previewUrl, onFile, error }) => {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) onFile(file);
  };

  return (
    <div className="field">
      <label>Dish photo</label>
      <div
        className={`dropzone ${dragging ? "is-dragging" : ""} ${previewUrl ? "has-image" : ""} ${error ? "has-error" : ""}`}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        role="button"
        tabIndex={0}
        aria-label="Upload dish photo"
      >
        {previewUrl ? (
          <>
            <img src={previewUrl} alt="Preview" />
            <span className="dropzone-change">
              <Icon name="upload" size={16} /> Change photo
            </span>
          </>
        ) : (
          <div className="dropzone-empty">
            <span className="dropzone-icon">
              <Icon name="image" size={28} />
            </span>
            <strong>Drop an image here</strong>
            <span>or click to browse · PNG, JPG, WEBP up to 5 MB</span>
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            if (e.target.files?.[0]) onFile(e.target.files[0]);
            e.target.value = "";
          }}
        />
      </div>
      {error && <span className="form-error">{error}</span>}
    </div>
  );
};

const PreviewCard = ({ values, previewUrl }) => (
  <div className="food-preview">
    <p className="food-preview-label">Customer preview</p>
    <div className="food-preview-card">
      <div className="food-preview-img">
        {previewUrl ? <img src={previewUrl} alt="" /> : <Icon name="image" size={32} />}
        {values.isBestseller && (
          <span className="badge badge-brand food-preview-tag">
            <Icon name="fire" size={12} /> Bestseller
          </span>
        )}
      </div>
      <div className="food-preview-body">
        <div className="row" style={{ gap: 8 }}>
          <span className={`diet ${values.isVeg ? "veg" : "nonveg"}`} />
          <strong className="truncate">{values.name || "Dish name"}</strong>
        </div>
        <p className="food-preview-desc">{values.description || "A short, tasty description will appear here."}</p>
        <div className="row" style={{ justifyContent: "space-between" }}>
          <strong className="food-preview-price">{money(values.price)}</strong>
          {!values.isAvailable && <span className="badge">Sold out</span>}
        </div>
      </div>
    </div>
  </div>
);

const FoodForm = ({ initial, onSubmit, onCancel, submitLabel = "Save", variant = "page", showPreview = false }) => {
  const { config } = useStore();
  const isEdit = Boolean(initial);
  const [values, setValues] = useState(() => toValues(initial, config.categories[0]));
  const [image, setImage] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [filePreview, setFilePreview] = useState("");
  useEffect(() => {
    if (!image) return setFilePreview("");
    const objectUrl = URL.createObjectURL(image);
    setFilePreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [image]);
  const previewUrl = filePreview || (initial ? imageUrl(initial.image) : "");

  const categories = useMemo(
    () => (values.category && !config.categories.includes(values.category) ? [...config.categories, values.category] : config.categories),
    [config.categories, values.category]
  );

  const set = (key) => (eOrValue) => {
    const value = eOrValue?.target ? eOrValue.target.value : eOrValue;
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const pickImage = (file) => {
    if (!file.type.startsWith("image/")) return setErrors((e) => ({ ...e, image: "Please choose an image file" }));
    if (file.size > MAX_IMAGE_BYTES) return setErrors((e) => ({ ...e, image: "Image must be 5 MB or smaller" }));
    setErrors((e) => ({ ...e, image: undefined }));
    setImage(file);
  };

  const validate = () => {
    const next = {};
    if (!values.name.trim()) next.name = "Name is required";
    if (!values.description.trim()) next.description = "Description is required";
    const price = Number(values.price);
    if (!values.price || Number.isNaN(price) || price <= 0) next.price = "Enter a price greater than 0";
    if (!isEdit && !image) next.image = "Please add a photo of the dish";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  // Fields that differ from the original item (edit mode).
  const changedFields = () => {
    const base = toValues(initial, config.categories[0]);
    return Object.fromEntries(
      Object.entries(values).filter(([k, v]) => (k === "price" ? Number(v) !== Number(base.price) : v !== base[k]))
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    const clean = { ...values, name: values.name.trim(), description: values.description.trim() };
    setSaving(true);
    const ok = await onSubmit({ values: clean, changed: isEdit ? changedFields() : clean, image });
    setSaving(false);
    if (ok && !isEdit) {
      setValues(toValues(null, values.category));
      setImage(null);
    }
  };

  return (
    <form className={`food-form food-form-${variant}`} onSubmit={handleSubmit} noValidate>
      <div className="food-form-fields">
        <div className="field">
          <label htmlFor="ff-name">Dish name</label>
          <input id="ff-name" className="input" value={values.name} onChange={set("name")} placeholder="e.g. Margherita Pasta" maxLength={80} />
          {errors.name && <span className="form-error">{errors.name}</span>}
        </div>

        <div className="field">
          <label htmlFor="ff-desc">Description</label>
          <textarea
            id="ff-desc"
            className="textarea"
            rows={variant === "page" ? 5 : 4}
            value={values.description}
            onChange={set("description")}
            placeholder="Ingredients, taste, portion size…"
            maxLength={400}
          />
          <span className="field-hint">{values.description.length}/400</span>
          {errors.description && <span className="form-error">{errors.description}</span>}
        </div>

        <div className="grid-2">
          <div className="field">
            <label htmlFor="ff-cat">Category</label>
            <select id="ff-cat" className="select" value={values.category} onChange={set("category")}>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="ff-price">Price</label>
            <div className="input-affix">
              <span>₹</span>
              <input
                id="ff-price"
                className="input"
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                value={values.price}
                onChange={set("price")}
                placeholder="249"
              />
            </div>
            {errors.price && <span className="form-error">{errors.price}</span>}
          </div>
        </div>

        <div className="food-form-toggles">
          <Switch id="ff-veg" checked={values.isVeg} onChange={set("isVeg")} label="Vegetarian" hint="Shows a green veg marker" />
          <Switch id="ff-best" checked={values.isBestseller} onChange={set("isBestseller")} label="Bestseller" hint="Highlighted on the menu" />
          <Switch id="ff-avail" checked={values.isAvailable} onChange={set("isAvailable")} label="Available" hint="Customers can order it" />
        </div>
      </div>

      <div className="food-form-side">
        <ImageDrop previewUrl={previewUrl} onFile={pickImage} error={errors.image} />
        {showPreview && <PreviewCard values={values} previewUrl={previewUrl} />}
      </div>

      <div className="food-form-actions">
        {onCancel && (
          <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={saving}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? <span className="spinner" style={{ width: 18, height: 18 }} /> : <Icon name={isEdit ? "check" : "plus"} size={18} />}
          {saving ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default FoodForm;
