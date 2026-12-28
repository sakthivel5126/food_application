import { useContext, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { AuthContext } from "../context/AuthContext";
import "./Pages.css";

function Orders() {
  const { API_BASE, token, user } = useContext(AuthContext);
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    fetch(`${API_BASE}/api/orders`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setOrders(data.orders || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [API_BASE, token]);

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <div className="page-header">
          <h1>Order Tracking &amp; History</h1>
          <Link to="/" className="btn-secondary" style={{ textDecoration: "none" }}>Order More Food</Link>
        </div>

        {location.state?.confirmedOrder && (
          <div className="alert-banner alert-success">
            Order <strong>{location.state.confirmedOrder._id}</strong> confirmed! Total: ₹{location.state.confirmedOrder.totalAmount} ({location.state.confirmedOrder.paymentMethod}).
          </div>
        )}

        {!user ? (
          <div className="panel-card">
            <p>Please <Link to="/account">sign in</Link> to view your order history and live status.</p>
          </div>
        ) : loading ? (
          <div className="panel-card"><p>Loading your orders...</p></div>
        ) : orders.length === 0 ? (
          <div className="panel-card"><p>No orders placed yet.</p></div>
        ) : (
          orders.map((order) => (
            <div className="panel-card" key={order._id}>
              <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
                <div>
                  <strong>Order #{order._id}</strong>
                  <div style={{ fontSize: 13, color: "#686b78" }}>
                    {new Date(order.createdAt).toLocaleString()} • Payment: {order.paymentMethod} ({order.paymentStatus})
                  </div>
                </div>
                <span className="status-badge">{order.status}</span>
              </div>
              <ul style={{ margin: "8px 0", paddingLeft: 20 }}>
                {(order.items || []).map((it, idx) => (
                  <li key={idx}>{it.name} × {it.quantity} — ₹{it.price * it.quantity}</li>
                ))}
              </ul>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: "#3d4152" }}>
                <span>Deliver to: {order.deliveryAddress?.line1}, {order.deliveryAddress?.city} - {order.deliveryAddress?.pincode}</span>
                <strong>Total: ₹{order.totalAmount}</strong>
              </div>
            </div>
          ))
        )}
      </div>
      <Footer />
    </>
  );
}

export default Orders;
