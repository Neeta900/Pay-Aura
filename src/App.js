// src/App.js (NO JSX) — added Admin route
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Buy from "./pages/Buy";
import Transfer from "./pages/Transfer";
import Transactions from "./pages/Transactions";
import AdminDashboard from "./pages/AdminDashboard";
import NavBar from "./components/NavBar";
import ProtectedRoute from "./components/ProtectedRoute";
import "./App.css";

export default function App() {
  return React.createElement(
    BrowserRouter,
    null,
    React.createElement(
      React.Fragment,
      null,
      React.createElement(NavBar, null),
      React.createElement(
        Routes,
        null,
        React.createElement(Route, { path: "/", element: React.createElement(Home, null) }),
        React.createElement(Route, { path: "/login", element: React.createElement(Login, null) }),
        React.createElement(Route, { path: "/signup", element: React.createElement(Signup, null) }),

        /* Protected user routes */
        React.createElement(Route, { path: "/dashboard", element: React.createElement(ProtectedRoute, null, React.createElement(Dashboard, null)) }),
        React.createElement(Route, { path: "/buy", element: React.createElement(ProtectedRoute, null, React.createElement(Buy, null)) }),
        React.createElement(Route, { path: "/transfer", element: React.createElement(ProtectedRoute, null, React.createElement(Transfer, null)) }),
        React.createElement(Route, { path: "/transactions", element: React.createElement(ProtectedRoute, null, React.createElement(Transactions, null)) }),

        /* Admin route (ProtectedRoute ensures authenticated; server enforces admin role) */
        React.createElement(Route, { path: "/admin", element: React.createElement(ProtectedRoute, null, React.createElement(AdminDashboard, null)) })
      )
    )
  );
}
