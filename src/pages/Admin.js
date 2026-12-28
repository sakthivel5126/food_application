import { useCallback, useContext, useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { AuthContext } from "../context/AuthContext";
import "./Pages.css";

function Admin() {
  const { API_BASE, token, user } = useContext(AuthContext);
  const [foods, setFoods] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState({ name: "", category: "Pizza", price: "", isVeg: true, description: "" });
  const [msg, setMsg] = useState("");

  const loadData = useCallback(async () => {
    if (!token) return;
    try {
      const [fRes, oRes] = await Promise.all([
        fetch(`${API_BASE}/api/foods`),
        fetch(`${API_BASE}/api/orders`, { headers: { Authorization: `Bearer ${token}` } })
      ]);
      const fData = await fRes.json();
      const oData = await oRes.json();
      if (fData.success) setFoods(fData.foods || []);
      if (oData.success) setOrders(oData.orders || []);
    } catch {}
  }, [API_BASE, token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (!user || user.role !== "admin") {
    return (
      <>
        <Navbar />
        <div className="page-shell">
          <div className="panel-card">
            <h2>Administrator Access Required</h2>
            <p>Sign in with an administrator account on the Account page to manage menu items and order statuses.</p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  const handleCreateFood = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_BASE}/api/foods`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ ...form, price: Number(form.price) })
    });
    const data = await res.json();
    if (res.ok && data.success) {
      setMsg(`Added "${data.food.name}".`);
      setForm({ name: "", category: "Pizza", price: "", isVeg: true, description: "" });
      loadData();
    } else {
      setMsg(data.message || "Failed to add item.");
    }
  };

  const handleDeleteFood = async (id) => {
    await fetch(`${API_BASE}/api/foods/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` }
    });
    loadData();
  };

  const handleStatusChange = async (orderId, status) => {
    await fetch(`${API_BASE}/api/orders/${orderId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status })
    });
    setMsg(`Order ${orderId} updated to ${status}.`);
    loadData();
  };

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <div className="page-header">
          <h1>Admin Dashboard</h1>
        </div>
        {msg && <div className="alert-banner alert-success">{msg}</div>}

        <div className="panel-card">
          <h3>Add Food Item</h3>
          <form onSubmit={handleCreateFood} className="form-grid">
            <input className="field-input" placeholder="Dish Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <input className="field-input" placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required />
            <input className="field-input" type="number" min="1" placeholder="Price (₹)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
            <select className="field-select" value={form.isVeg ? "veg" : "nonveg"} onChange={(e) => setForm({ ...form, isVeg: e.target.value === "veg" })}>
              <option value="veg">Pure Veg</option>
              <option value="nonveg">Non-Veg</option>
            </select>
            <input className="field-input" placeholder="Short description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <button type="submit" className="btn-primary">Add Item</button>
          </form>
        </div>

        <div className="panel-card">
          <h3>Manage Orders ({orders.length})</h3>
          <div style={{ overflowX: "auto" }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o._id}>
                    <td>{o._id}</td>
                    <td>{o.userEmail}</td>
                    <td>₹{o.totalAmount}</td>
                    <td>{o.paymentMethod}</td>
                    <td>
                      <select className="field-select" value={o.status} onChange={(e) => handleStatusChange(o._id, e.target.value)}>
                        <option value="Placed">Placed</option>
                        <option value="Preparing">Preparing</option>
                        <option value="Out for Delivery">Out for Delivery</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel-card">
          <h3>Menu Items ({foods.length})</h3>
          <div style={{ overflowX: "auto" }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th>Price</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {foods.slice(0, 30).map((f) => (
                  <tr key={f._id}>
                    <td>{f.name}</td>
                    <td>{f.category}</td>
                    <td>{f.isVeg ? "Veg" : "Non-Veg"}</td>
                    <td>₹{f.price}</td>
                    <td><button type="button" className="btn-danger" onClick={() => handleDeleteFood(f._id)}>Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}

export default Admin;
