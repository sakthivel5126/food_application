import { useContext, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { CartContext } from "../context/CartContext";
import "./Home.css";

function RestaurantDetails() {
  const { id } = useParams();
  const { addToCart } = useContext(CartContext);
  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);

  useEffect(() => {
    fetch("/data/Restaurant.json")
      .then((res) => res.json())
      .then((data) => {
        const selectedRestaurant = data.find((item) => item.info.id === id);
        setRestaurant(selectedRestaurant?.info || null);
      });

    fetch("/data/menu.json")
      .then((res) => res.json())
      .then((data) => {
        const firstSection = data[0]?.card?.card;
        const items = firstSection?.itemCards || [];
        setMenuItems(items.slice(0, 8).map((entry) => entry?.card?.info).filter(Boolean));
      });
  }, [id]);

  if (!restaurant) {
    return <h2>Loading...</h2>;
  }

  return (
    <>
      <Navbar />

      <div className="restaurant-details">
        <div className="details-header">
          <h1>{restaurant.name}</h1>
          <p>{restaurant.cuisines?.join(", ")}</p>
          <p>{restaurant.costForTwo}</p>
        </div>

        <div className="menu-list">
          {menuItems.map((item, index) => (
            <div className="menu-card" key={index}>
              <div>
                <h3>{item.name}</h3>
                <p>{item.description || "Freshly prepared and served hot."}</p>
                <p className="menu-price">₹{item.defaultPrice / 100}</p>
              </div>
              <button
                className="add-cart-btn"
                onClick={() => addToCart({ id: item.id, name: item.name, price: item.defaultPrice / 100 })}
              >
                Add to Cart
              </button>
            </div>
          ))}
        </div>
      </div>

      <Footer />
    </>
  );
}

export default RestaurantDetails;