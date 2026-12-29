import { useSearchParams } from "react-router-dom";
import ExploreMenu from "../../components/ExploreMenu/ExploreMenu";
import FoodDisplay from "../../components/FoodDisplay/FoodDisplay";

// Full menu page. Category and search live in the URL so results are shareable.
const Menu = () => {
  const [params, setParams] = useSearchParams();
  const category = params.get("category") || "All";
  const search = params.get("q") || "";

  const update = (key, value, fallback) => {
    const next = new URLSearchParams(params);
    if (!value || value === fallback) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const setCategory = (v) => update("category", typeof v === "function" ? v(category) : v, "All");
  const setSearch = (v) => update("q", v, "");

  return (
    <div className="container page">
      <h1 className="page-title">Our menu</h1>
      <p className="page-sub">Fresh, made-to-order dishes. Filter, sort and find exactly what you&apos;re craving.</p>
      <ExploreMenu category={category} setCategory={setCategory} compact />
      <FoodDisplay
        category={category}
        search={search}
        onSearch={setSearch}
        title={category === "All" ? "All dishes" : category}
      />
    </div>
  );
};

export default Menu;
