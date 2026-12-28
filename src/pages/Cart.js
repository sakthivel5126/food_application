import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { CartContext } from "../context/CartContext";
import { AuthContext } from "../context/AuthContext";
import "./Cart.css";
import "./Pages.css";

function Cart() {
  const { cartItems, cartTotal, increaseQuantity, decreaseQuantity, clearCart } = useContext(CartContext);
  const { API_BASE, token, user } = useContext(AuthContext);
  const navigate = useNavigate();

  const savedAddresses = user?.addresses || [];
  const [selectedAddressId, setSelectedAddressId] = useState(savedAddresses[0]?._id || "new");
  const [customAddress, setCustomAddress] = useState({ label: "Home", line1: "", city: "", pincode: "", phone: "" });
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [error, setError] = useState("");
  const [placing, setPlacing] = useState(false);

  const handleCheckout = async (e) => {
    e.preventDefault();
    setError("");
    if (!user || !token) {
      setError("Please sign in on the Account page to place your order.");
      return;
    }

    const deliveryAddress =
      selectedAddressId !== "new"
        ? savedAddresses.find((a) => a._id === selectedAddressId)
        : customAddress;

    if (!deliveryAddress || !deliveryAddress.line1 || !deliveryAddress.city || !deliveryAddress.pincode || !deliveryAddress.phone) {
      setError("Please provide a complete delivery address.");
      return;
    }

    setPlacing(true);
    try {
      const res = await fetch(`${API_BASE}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          items: cartItems,
          deliveryAddress,
          paymentMethod
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || "Checkout failed");
      clearCart();
      navigate("/orders", { state: { confirmedOrder: data.order } });
    } catch (err) {
      setError(err.message);
    } finally {
      setPlacing(false);
    }
  };

  return (
    <>
      <Navbar />

      <div className="cart-container" style={{ flexDirection: "column", alignItems: "center", gap: 20 }}>
        {cartItems.length === 0 ? (
          <div className="cart-card">
            <img src="/images/Cart_empty.png" alt="Empty cart" className="picture" />
            <h2>Cart is Empty</h2>
            <p><span>You can go to home page to view more restaurants</span></p>
            <Link to="/" className="shop-btn" style={{ textDecoration: "none" }}>
              See Restaurants near you
            </Link>
          </div>
        ) : (
          <>
            <div className="bill-card">
              <h2>Your Cart</h2>
              {cartItems.map((item) => (
                <div className="bill-row" key={item.id}>
                  <span>{item.name}</span>
                  <div className="quantity-controls">
                    <button type="button" onClick={() => decreaseQuantity(item.id)}>-</button>
                    <span>{item.quantity}</span>
                    <button type="button" onClick={() => increaseQuantity(item.id)}>+</button>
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

            <form className="panel-card" style={{ width: "100%", maxWidth: 460 }} onSubmit={handleCheckout}>
              <h3>Checkout &amp; Delivery</h3>
              {error && <div className="alert-banner alert-error">{error}</div>}
              {!user && (
                <p style={{ fontSize: 14, color: "#686b78" }}>
                  <Link to="/account">Sign in</Link> to save addresses and track your order.
                </p>
              )}

              {savedAddresses.length > 0 && (
                <div style={{ marginBottom: 12 }}>
                  <label style={{ display: "block", fontSize: 13, marginBottom: 4 }}>Delivery Address</label>
                  <select
                    className="field-select"
                    value={selectedAddressId}
                    onChange={(e) => setSelectedAddressId(e.target.value)}
                  >
                    {savedAddresses.map((a) => (
                      <option key={a._id} value={a._id}>
                        {a.label}: {a.line1}, {a.city} - {a.pincode}
                      </option>
                    ))}
                    <option value="new">+ Enter a different address</option>
                  </select>
                </div>
              )}

              {(savedAddresses.length === 0 || selectedAddressId === "new") && (
                <div style={{ display: "grid", gap: 8, marginBottom: 12 }}>
                  <input className="field-input" placeholder="Address Line" value={customAddress.line1} onChange={(e) => setCustomAddress({ ...customAddress, line1: e.target.value })} required />
                  <input className="field-input" placeholder="City" value={customAddress.city} onChange={(e) => setCustomAddress({ ...customAddress, city: e.target.value })} required />
                  <input className="field-input" placeholder="Pincode" value={customAddress.pincode} onChange={(e) => setCustomAddress({ ...customAddress, pincode: e.target.value })} required />
                  <input className="field-input" placeholder="Phone Number" value={customAddress.phone} onChange={(e) => setCustomAddress({ ...customAddress, phone: e.target.value })} required />
                </div>
              )}

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontSize: 13, marginBottom: 4 }}>Payment Mode (Demo / Simulated)</label>
                <select className="field-select" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                  <option value="COD">Cash on Delivery (COD)</option>
                  <option value="SIMULATED_UPI">Simulated UPI (Demo Only)</option>
                  <option value="SIMULATED_CARD">Simulated Card (Demo Only)</option>
                </select>
              </div>

              <button type="submit" className="btn-primary" style={{ width: "100%" }} disabled={placing}>
                {placing ? "Placing Order..." : `Place Order (₹${cartTotal})`}
              </button>
            </form>
          </>
        )}
      </div>
      <Footer />
    </>
  );
}

export default Cart;
