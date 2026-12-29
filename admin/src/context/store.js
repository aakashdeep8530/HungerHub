import { createContext, useContext } from "react";

// Kept apart from the provider so hot reloads don't recreate the context object.
export const StoreContext = createContext(null);
export const useStore = () => useContext(StoreContext);
