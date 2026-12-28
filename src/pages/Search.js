import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./Search.css";
import "./Pages.css";

function Search() {
  const [restaurants, setRestaurants] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [vegOnly, setVegOnly] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetch("/data/Restaurant.json")
      .then((res) => res.json())
      .then((data) => setRestaurants(data))
      .catch(() => {});
  }, []);

  const filteredRestaurants = restaurants.filter((restaurant) => {
    const matchesText =
      restaurant.info.name.toLowerCase().includes(searchText.toLowerCase()) ||
      restaurant.info.cuisines.join(" ").toLowerCase().includes(searchText.toLowerCase());
    const matchesVeg = !vegOnly || Boolean(restaurant.info.veg);
    return matchesText && matchesVeg;
  });

  const displayedRestaurants = searchText || vegOnly
    ? filteredRestaurants
    : filteredRestaurants.slice(0, 10);

  return (
    <>
      <Navbar />

      <div className="search-container">
        <h1>Search Restaurants</h1>

        <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginBottom: 16 }}>
          <input
            type="text"
            placeholder="Search by restaurant or cuisine..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="search-input"
            style={{ marginBottom: 0 }}
          />
          <button
            type="button"
            className={`filter-pill ${vegOnly ? "active" : ""}`}
            onClick={() => setVegOnly((v) => !v)}
          >
            Pure Veg Only
          </button>
        </div>

        <h2>{searchText || vegOnly ? "Search Results" : "Top Restaurants"}</h2>

        <div className="restaurant-container">
          {displayedRestaurants.length > 0 ? (
            displayedRestaurants.map((restaurant) => (
              <div
                className="search-card"
                key={restaurant.info.id}
                style={{ cursor: "pointer" }}
                onClick={() => navigate(`/restaurant/${restaurant.info.id}`)}
              >
                <h3>{restaurant.info.name}</h3>
                <p style={{ fontSize: 13, color: "#686b78", margin: "4px 0" }}>{restaurant.info.cuisines.join(", ")}</p>
                <span className="rating">{restaurant.info.avgRating} ★</span>
              </div>
            ))
          ) : (
            <h2 className="not-found">No Restaurants Found</h2>
          )}
        </div>
      </div>

      <Footer />
    </>
  );
}

export default Search;
