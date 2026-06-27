import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./Home.css";

function Home() {
  const [restaurants, setRestaurants] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetch("/data/Restaurant.json")
      .then((res) => res.json())
      .then((data) => setRestaurants(data));
  }, []);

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

      <div className="restaurant-container">
        {restaurants.map((restaurant, index) => (
          <div
            className="card"
            key={index}
            onClick={() => navigate(`/restaurant/${restaurant.info.id}`)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                navigate(`/restaurant/${restaurant.info.id}`);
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
              <h3>{restaurant.info.name}</h3>

              <p className="cuisine">
                {restaurant.info.cuisines.join(", ")}
              </p>

              <p className="cost">
                {restaurant.info.costForTwo}
              </p>

              <div className="bottom-row">
                <span className="rating">
                  {restaurant.info.avgRating} Rating
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Footer />
    </>
  );
}

export default Home;