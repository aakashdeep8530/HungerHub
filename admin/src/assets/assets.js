import profile_image from "./profile_image.png";

export const assets = {
  profile_image,
};

// Single source of truth for the backend origin.
export const url = import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";
