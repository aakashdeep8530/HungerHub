import { useState } from "react";
import { Link } from "react-router-dom";
import Header from "../../components/Header/Header";
import HowItWorks from "../../components/HowItWorks/HowItWorks";
import ExploreMenu from "../../components/ExploreMenu/ExploreMenu";
import FoodDisplay from "../../components/FoodDisplay/FoodDisplay";
import Offers from "../../components/Offers/Offers";
import AppDownload from "../../components/AppDownload/AppDownload";
import Icon from "../../components/Icon/Icon";

const Home = () => {
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");

  return (
    <div className="container">
      <Header />
      <HowItWorks />
      <ExploreMenu category={category} setCategory={setCategory} />
      <FoodDisplay
        category={category}
        search={search}
        onSearch={setSearch}
        limit={12}
        footer={
          <div style={{ display: "flex", justifyContent: "center", marginTop: 32 }}>
            <Link to={`/menu${category !== "All" ? `?category=${encodeURIComponent(category)}` : ""}`} className="btn btn-outline btn-lg">
              View full menu <Icon name="arrowRight" size={18} />
            </Link>
          </div>
        }
      />
      <Offers />
      <AppDownload />
    </div>
  );
};

export default Home;
