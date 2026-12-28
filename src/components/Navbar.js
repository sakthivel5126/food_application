import { useContext } from "react";
import "./Navbar.css";

import { Link } from "react-router-dom";
import { CartContext } from "../context/CartContext";
import { AuthContext } from "../context/AuthContext";

function Navbar() {
  const { cartCount, clearCart } = useContext(CartContext);
  const { user, favourites, logout } = useContext(AuthContext);

  const handleLogout = () => {
    logout();
    clearCart();
  };

  return (
    <nav className="navbar">
      <div className="brand">
        <Link to="/" style={{ display: "flex", alignItems: "center", gap: "10px", textDecoration: "none", color: "inherit" }}>
          <img
            src="/images/image.png"
            alt="FoodHub logo"
            className="logo"
            onError={(e) => { e.currentTarget.src = "/logo192.png"; }}
          />
          <span className="brand-name">FoodHub</span>
        </Link>
      </div>

      <ul>
        <li><Link to="/">Home</Link></li>
        <li><Link to="/search">Search</Link></li>
        <li><Link to="/favourites">Favourites ({favourites.length})</Link></li>
        <li><Link to="/orders">Orders</Link></li>
        <li><Link to="/cart">Cart ({cartCount})</Link></li>
        {user?.role === "admin" && <li><Link to="/admin">Admin</Link></li>}
        {user ? (
          <li>
            <Link to="/account">{user.name.split(" ")[0]}</Link>
            {" | "}
            <button
              type="button"
              onClick={handleLogout}
              style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", font: "inherit", padding: 0 }}
            >
              Logout
            </button>
          </li>
        ) : (
          <li><Link to="/account">Sign In</Link></li>
        )}
        <li><Link to="/help">Help</Link></li>
      </ul>
    </nav>
  );
}

export default Navbar;
