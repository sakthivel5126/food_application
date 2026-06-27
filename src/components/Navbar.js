import { useContext } from "react";
import "./Navbar.css";

import { Link } from "react-router-dom";
import { CartContext } from "../context/CartContext";

function Navbar() {
  const { cartCount } = useContext(CartContext);

  return (
    <nav className="navbar">
      <div className="brand">
        <img
          src="https://svgsilh.com/svg/2085075.svg"
          alt="Company logo"
          className="logo"
        />
        <span className="brand-name">FoodHub</span>
      </div>

      <ul>
        <li><Link to="/">Home</Link></li>
        <li><Link to="/help">Help</Link></li>
        <li><Link to="/search">Search</Link></li>
        <li><Link to="/cart">Cart ({cartCount})</Link></li>
      </ul>
    </nav>
  );
}

export default Navbar;