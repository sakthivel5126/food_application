import { useContext, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { AuthContext } from "../context/AuthContext";
import "./Pages.css";

function Account() {
  const { user, login, register, logout, addAddress, deleteAddress } = useContext(AuthContext);
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [addr, setAddr] = useState({ label: "Home", line1: "", city: "", pincode: "", phone: "" });
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [busy, setBusy] = useState(false);

  const handleAuth = async (e) => {
    e.preventDefault();
    setMsg({ type: "", text: "" });
    setBusy(true);
    try {
      if (mode === "login") {
        await login(email, password);
        setMsg({ type: "success", text: "Signed in successfully." });
      } else {
        await register(name, email, password);
        setMsg({ type: "success", text: "Account created and signed in." });
      }
      setPassword("");
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setMsg({ type: "", text: "" });
    try {
      await addAddress(addr);
      setAddr({ label: "Home", line1: "", city: "", pincode: "", phone: "" });
      setMsg({ type: "success", text: "Delivery address saved." });
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    }
  };

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <div className="page-header">
          <h1>{user ? `Welcome, ${user.name}` : "Account & Delivery Addresses"}</h1>
          {user && <button type="button" className="btn-secondary" onClick={logout}>Sign Out</button>}
        </div>

        {msg.text && (
          <div className={`alert-banner ${msg.type === "error" ? "alert-error" : "alert-success"}`}>
            {msg.text}
          </div>
        )}

        {!user ? (
          <div className="panel-card" style={{ maxWidth: 460 }}>
            <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
              <button
                type="button"
                className={`filter-pill ${mode === "login" ? "active" : ""}`}
                onClick={() => setMode("login")}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`filter-pill ${mode === "register" ? "active" : ""}`}
                onClick={() => setMode("register")}
              >
                Create Account
              </button>
            </div>
            <form onSubmit={handleAuth} style={{ display: "grid", gap: 12 }}>
              {mode === "register" && (
                <input
                  className="field-input"
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              )}
              <input
                className="field-input"
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <input
                className="field-input"
                type="password"
                placeholder="Password (min 6 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
              />
              <button type="submit" className="btn-primary" disabled={busy}>
                {busy ? "Please wait..." : mode === "login" ? "Sign In" : "Register"}
              </button>
            </form>
          </div>
        ) : (
          <>
            <div className="panel-card">
              <h3>Profile</h3>
              <p><strong>Email:</strong> {user.email}</p>
              <p><strong>Role:</strong> {user.role}</p>
            </div>

            <div className="panel-card">
              <h3>Saved Delivery Addresses</h3>
              {(user.addresses || []).length === 0 ? (
                <p style={{ color: "#686b78" }}>No delivery addresses saved yet.</p>
              ) : (
                <div style={{ display: "grid", gap: 10, marginBottom: 16 }}>
                  {user.addresses.map((a) => (
                    <div
                      key={a._id}
                      style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 12, border: "1px solid #e6eaef", borderRadius: 8 }}
                    >
                      <div>
                        <strong>{a.label}</strong> — {a.line1}, {a.city} - {a.pincode} (Phone: {a.phone})
                      </div>
                      <button type="button" className="btn-danger" onClick={() => deleteAddress(a._id)}>Delete</button>
                    </div>
                  ))}
                </div>
              )}

              <h4>Add New Address</h4>
              <form onSubmit={handleAddAddress} className="form-grid">
                <input className="field-input" placeholder="Label (Home / Work)" value={addr.label} onChange={(e) => setAddr({ ...addr, label: e.target.value })} />
                <input className="field-input" placeholder="Street / Door No." value={addr.line1} onChange={(e) => setAddr({ ...addr, line1: e.target.value })} required />
                <input className="field-input" placeholder="City" value={addr.city} onChange={(e) => setAddr({ ...addr, city: e.target.value })} required />
                <input className="field-input" placeholder="Pincode" value={addr.pincode} onChange={(e) => setAddr({ ...addr, pincode: e.target.value })} required />
                <input className="field-input" placeholder="Phone Number" value={addr.phone} onChange={(e) => setAddr({ ...addr, phone: e.target.value })} required />
                <button type="submit" className="btn-primary">Save Address</button>
              </form>
            </div>
          </>
        )}
      </div>
      <Footer />
    </>
  );
}

export default Account;
