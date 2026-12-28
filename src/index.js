import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import Home from "./pages/Home";
import Search from "./pages/Search";
import Help from "./pages/Help";
import Cart from "./pages/Cart";
import RestaurantDetails from "./pages/RestaurantDetails";
import Account from "./pages/Account";
import Orders from "./pages/Orders";
import Favourites from "./pages/Favourites";
import Admin from "./pages/Admin";

const router = createBrowserRouter([
  { path: "/", element: <Home /> },
  { path: "/search", element: <Search /> },
  { path: "/help", element: <Help /> },
  { path: "/cart", element: <Cart /> },
  { path: "/restaurant/:id", element: <RestaurantDetails /> },
  { path: "/account", element: <Account /> },
  { path: "/orders", element: <Orders /> },
  { path: "/favourites", element: <Favourites /> },
  { path: "/admin", element: <Admin /> }
]);

const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  <React.StrictMode>
    <AuthProvider>
      <CartProvider>
        <RouterProvider router={router} />
      </CartProvider>
    </AuthProvider>
  </React.StrictMode>
);
