import { useContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { AuthContext } from "../context/AuthContext";
import { CartContext } from "../context/CartContext";
import "./Home.css";
import "./Pages.css";

function Home() {
  const [restaurants, setRestaurants] = useState([]);
  const [foods, setFoods] = useState([]);
  const [vegFilter, setVegFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const { API_BASE, favourites, toggleFavourite } = useContext(AuthContext);
  const { addToCart } = useContext(CartContext);

  useEffect(() => {
    fetch("/data/Restaurant.json")
      .then((res) => res.json())
      .then((data) => setRestaurants(data))
      .catch(() => {});

    fetch(`${API_BASE}/api/foods`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.foods)) {
          setFoods(data.foods);
        }
      })
      .catch(() => {
        fetch("/data/menu.json")
          .then((r) => r.json())
          .then((raw) => {
            const parsed = [];
            for (const g of raw) {
              for (const c of g?.card?.card?.itemCards || []) {
                const info = c?.card?.info;
                if (!info) continue;
                parsed.push({
                  _id: info.id,
                  name: info.name,
                  category: info.category || "Popular",
                  price: Math.max(49, Math.round((info.defaultPrice || info.price || 15000) / 100)),
                  isVeg: Boolean(info.isVeg),
                  image: info.imgName ? `/images/${info.imgName}` : "/images/food.jpeg"
                });
              }
            }
            setFoods(parsed);
          })
          .catch(() => {});
      });
  }, [API_BASE]);

  const categories = useMemo(() => {
    const set = new Set(["All"]);
    foods.forEach((f) => f.category && set.add(f.category));
    return Array.from(set).slice(0, 8);
  }, [foods]);

  const filteredRestaurants = useMemo(() => {
    return restaurants.filter((r) => {
      const matchesVeg = vegFilter === "veg" ? Boolean(r.info.veg) : vegFilter === "nonveg" ? !r.info.veg : true;
      const matchesQuery = !query || r.info.name.toLowerCase().includes(query.toLowerCase()) || r.info.cuisines.join(" ").toLowerCase().includes(query.toLowerCase());
      return matchesVeg && matchesQuery;
    });
  }, [restaurants, vegFilter, query]);

  const filteredFoods = useMemo(() => {
    return foods.filter((f) => {
      const matchesVeg = vegFilter === "veg" ? f.isVeg : vegFilter === "nonveg" ? !f.isVeg : true;
      const matchesCat = categoryFilter === "All" || f.category === categoryFilter;
      const matchesQuery = !query || f.name.toLowerCase().includes(query.toLowerCase());
      return matchesVeg && matchesCat && matchesQuery;
    });
  }, [foods, vegFilter, categoryFilter, query]);

  const getRestaurantImage = (restaurant) => {
    const imageId = restaurant?.info?.cloudinaryImageId;
    if (imageId) {
      return `https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,w_508,h_320/${imageId}`;
    }
    return "/images/2xempty_cart_yfxml0.avif";
  };

  return (
    <>
      <Navbar />

      <div className="filter-bar">
        <input
          type="text"
          className="field-input"
          style={{ maxWidth: 260 }}
          placeholder="Search restaurants or dishes..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="button" className={`filter-pill ${vegFilter === "all" ? "active" : ""}`} onClick={() => setVegFilter("all")}>All</button>
        <button type="button" className={`filter-pill ${vegFilter === "veg" ? "active" : ""}`} onClick={() => setVegFilter("veg")}>Pure Veg</button>
        <button type="button" className={`filter-pill ${vegFilter === "nonveg" ? "active" : ""}`} onClick={() => setVegFilter("nonveg")}>Non-Veg</button>
        {categories.map((cat) => (
          <button
            type="button"
            key={cat}
            className={`filter-pill ${categoryFilter === cat ? "active" : ""}`}
            onClick={() => setCategoryFilter(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <h2 style={{ margin: "20px 24px 0" }}>Restaurants Near You ({filteredRestaurants.length})</h2>
      <div className="restaurant-container">
        {filteredRestaurants.map((restaurant, index) => {
          const id = String(restaurant.info.id);
          const isFav = favourites.includes(id);
          return (
            <div
              className="card"
              key={id || index}
              onClick={() => navigate(`/restaurant/${id}`)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  navigate(`/restaurant/${id}`);
                }
              }}
            >
              <img
                src={getRestaurantImage(restaurant)}
                alt={restaurant.info.name}
                className="card-image"
                loading="lazy"
              />

              <div className="card-body">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <h3>{restaurant.info.name}</h3>
                  <button
                    type="button"
                    className={`fav-btn ${isFav ? "active" : ""}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavourite(id);
                    }}
                    aria-label="Toggle favourite"
                  >
                    {isFav ? "♥" : "♡"}
                  </button>
                </div>

                <p className="cuisine">{restaurant.info.cuisines.join(", ")}</p>
                <p className="cost">{restaurant.info.costForTwo}</p>

                <div className="bottom-row">
                  <span className="rating">{restaurant.info.avgRating} Rating</span>
                  <span style={{ fontSize: 12, color: "#686b78" }}>
                    <span className={`veg-dot ${restaurant.info.veg ? "veg" : "nonveg"}`} />
                    {restaurant.info.veg ? "Veg" : "Mixed"}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredFoods.length > 0 && (
        <>
          <h2 style={{ margin: "12px 24px 0" }}>Popular Dishes ({filteredFoods.length})</h2>
          <div className="menu-grid">
            {filteredFoods.slice(0, 12).map((item) => (
              <div className="menu-card" key={item._id}>
                <img
                  src={item.image || "/images/food.jpeg"}
                  alt={item.name}
                  loading="lazy"
                  onError={(e) => { e.currentTarget.src = "/images/food.jpeg"; }}
                />
                <div className="menu-card-body">
                  <div style={{ fontSize: 12, color: "#686b78", marginBottom: 4 }}>
                    <span className={`veg-dot ${item.isVeg ? "veg" : "nonveg"}`} />
                    {item.category}
                  </div>
                  <h4 style={{ margin: "0 0 6px" }}>{item.name}</h4>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10 }}>
                    <strong>₹{item.price}</strong>
                    <button
                      type="button"
                      className="btn-primary"
                      style={{ padding: "6px 12px" }}
                      onClick={() => addToCart({ id: item._id, name: item.name, price: item.price, image: item.image })}
                    >
                      Add +
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <Footer />
    </>
  );
}

export default Home;
