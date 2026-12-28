import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { AuthContext } from "../context/AuthContext";
import "./Pages.css";

function Favourites() {
  const { favourites, toggleFavourite } = useContext(AuthContext);
  const [restaurants, setRestaurants] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetch("/data/Restaurant.json")
      .then((res) => res.json())
      .then((data) => setRestaurants(data))
      .catch(() => {});
  }, []);

  const favRestaurants = restaurants.filter((r) => favourites.includes(String(r.info.id)));

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <div className="page-header">
          <h1>Your Favourites</h1>
        </div>
        {favRestaurants.length === 0 ? (
          <div className="panel-card">
            <p>You haven't saved any favourite restaurants yet. Click the heart button on any restaurant on the home page!</p>
          </div>
        ) : (
          <div className="restaurant-container" style={{ padding: 0 }}>
            {favRestaurants.map((restaurant) => (
              <div className="card" key={restaurant.info.id} onClick={() => navigate(`/restaurant/${restaurant.info.id}`)}>
                <img
                  src={restaurant.info.cloudinaryImageId ? `https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,w_508,h_320/${restaurant.info.cloudinaryImageId}` : "/images/food.jpeg"}
                  alt={restaurant.info.name}
                  className="card-image"
                />
                <div className="card-body">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <h3>{restaurant.info.name}</h3>
                    <button
                      type="button"
                      className="fav-btn active"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavourite(restaurant.info.id);
                      }}
                    >
                      ♥ Saved
                    </button>
                  </div>
                  <p className="cuisine">{restaurant.info.cuisines.join(", ")}</p>
                  <p className="cost">{restaurant.info.costForTwo}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </>
  );
}

export default Favourites;
