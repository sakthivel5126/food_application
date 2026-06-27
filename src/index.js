import React from "react";
import ReactDOM from "react-dom/client";
import {createBrowserRouter,RouterProvider,} from "react-router-dom";

import { CartProvider } from "./context/CartContext";
import Home from "./pages/Home";
import Search from "./pages/Search";
import Help from "./pages/Help";
import Cart from "./pages/Cart";
import RestaurantDetails from "./pages/RestaurantDetails";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/search",
    element: <Search />,
  },
  {
    path: "/help",
    element: <Help />,
  },
  {
    path: "/cart",
    element: <Cart />,
  },
  {
    path: "/restaurant/:id",
    element: <RestaurantDetails />,
  },
]);

const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  <React.StrictMode>
    <CartProvider>
      <RouterProvider router={router} />
    </CartProvider>
  </React.StrictMode>
);