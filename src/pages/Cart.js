import { useContext } from "react";
import Navbar from "../components/Navbar";
import "./Cart.css";
import Footer from "../components/Footer";
import { Link } from "react-router-dom";
import { CartContext } from "../context/CartContext";

function Cart() {
  const { cartItems, cartTotal, increaseQuantity, decreaseQuantity } = useContext(CartContext);

  return (
    <>
      <Navbar />

      <div className="cart-container">
        {cartItems.length === 0 ? (
          <div className="cart-card">
            <img src="/images/Cart_empty.png" alt="." className="picture"></img>
            <h2>Cart is Empty</h2>
            <p>
              <span>You can go to home page to view more restaurants</span>
            </p>
            <Link to="/" className="shop-btn" style={{ textDecoration: "none" }}>
              See Restaurants near you
            </Link>
          </div>
        ) : (
          <div className="bill-card">
            <h2>Your Cart</h2>
            {cartItems.map((item) => (
              <div className="bill-row" key={item.id}>
                <span>{item.name}</span>
                <div className="quantity-controls">
                  <button onClick={() => decreaseQuantity(item.id)}>-</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => increaseQuantity(item.id)}>+</button>
                </div>
                <span>₹{item.price * item.quantity}</span>
              </div>
            ))}
            <hr />
            <div className="bill-row total">
              <span>Total</span>
              <span>₹{cartTotal}</span>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </>
  );
}

export default Cart;