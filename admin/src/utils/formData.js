// Builds the multipart body the /api/food endpoints expect (booleans as "true"/"false").
export const toFormData = (fields, image, id) => {
  const fd = new FormData();
  if (id) fd.append("id", id);
  Object.entries(fields).forEach(([k, v]) => fd.append(k, typeof v === "boolean" ? String(v) : v));
  if (image) fd.append("image", image);
  return fd;
};
