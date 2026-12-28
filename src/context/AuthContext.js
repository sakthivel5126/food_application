import { createContext, useCallback, useEffect, useState } from "react";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000";
const AuthContext = createContext();

function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("foodhub-token") || "");
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem("foodhub-user");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [localFavs, setLocalFavs] = useState(() => {
    try {
      const raw = localStorage.getItem("foodhub-favs");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const persistAuth = (nextToken, nextUser) => {
    setToken(nextToken || "");
    setUser(nextUser || null);
    if (nextToken) localStorage.setItem("foodhub-token", nextToken);
    else localStorage.removeItem("foodhub-token");
    if (nextUser) localStorage.setItem("foodhub-user", JSON.stringify(nextUser));
    else localStorage.removeItem("foodhub-user");
  };

  const refreshMe = useCallback(async (activeToken) => {
    if (!activeToken) return;
    try {
      const res = await fetch(`${API_BASE}/api/auth/me`, {
        headers: { Authorization: `Bearer ${activeToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.user) persistAuth(activeToken, data.user);
      } else if (res.status === 401) {
        persistAuth("", null);
      }
    } catch {
      // Backend optional in offline static preview
    }
  }, []);

  useEffect(() => {
    refreshMe(token);
  }, [token, refreshMe]);

  const login = async (email, password) => {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.message || "Login failed");
    persistAuth(data.token, data.user);
    return data.user;
  };

  const register = async (name, email, password) => {
    const res = await fetch(`${API_BASE}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password })
    });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.message || "Registration failed");
    persistAuth(data.token, data.user);
    return data.user;
  };

  const logout = () => persistAuth("", null);

  const favourites = user ? (user.favourites || []) : localFavs;

  const toggleFavourite = async (itemId) => {
    const id = String(itemId);
    if (token && user) {
      try {
        const res = await fetch(`${API_BASE}/api/user/favourites`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ itemId: id })
        });
        const data = await res.json();
        if (res.ok && data.success) {
          persistAuth(token, { ...user, favourites: data.favourites });
          return;
        }
      } catch {}
    }
    setLocalFavs((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      localStorage.setItem("foodhub-favs", JSON.stringify(next));
      return next;
    });
  };

  const addAddress = async (address) => {
    if (!token || !user) throw new Error("Please sign in to save delivery addresses.");
    const res = await fetch(`${API_BASE}/api/user/addresses`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(address)
    });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.message || "Could not save address");
    persistAuth(token, { ...user, addresses: data.addresses });
    return data.addresses;
  };

  const deleteAddress = async (addressId) => {
    if (!token || !user) return;
    const res = await fetch(`${API_BASE}/api/user/addresses/${addressId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    if (res.ok && data.success) {
      persistAuth(token, { ...user, addresses: data.addresses });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        API_BASE,
        token,
        user,
        favourites,
        login,
        register,
        logout,
        toggleFavourite,
        addAddress,
        deleteAddress
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export { AuthContext, AuthProvider, API_BASE };
