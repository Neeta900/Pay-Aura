// src/components/NavBar.js (NO JSX)
import React from "react";
import { NavLink } from "react-router-dom";

export default function NavBar() {
  return React.createElement(
    "header",
    { style: navWrap },
    React.createElement(
      "div",
      { style: navInner },
      React.createElement("div", { style: brand }, "Pay Aura"),
      React.createElement(
        "nav",
        { style: navLinks },
        React.createElement(NavLink, { to: "/", style: linkStyle }, "Home"),
        React.createElement(NavLink, { to: "/login", style: linkStyle }, "Login"),
        React.createElement(NavLink, { to: "/signup", style: linkStyle }, "Signup"),
        React.createElement(NavLink, { to: "/dashboard", style: ctaStyle }, "Dashboard")
      )
    )
  );
}

/* styles */
const navWrap = {
  position: "sticky",
  top: 0,
  zIndex: 80,
  background: "var(--primary)",
  color: "#fff",
  boxShadow: "0 4px 18px rgba(10,26,68,0.12)"
};

const navInner = {
  maxWidth: 1100,
  margin: "0 auto",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "10px 16px"
};

const brand = { fontWeight: 800, fontSize: 18 };

const navLinks = { display: "flex", gap: 12, alignItems: "center" };

const linkStyle = {
  color: "rgba(255,255,255,0.9)",
  textDecoration: "none",
  padding: "8px 10px",
  borderRadius: 8,
  fontWeight: 600
};

const ctaStyle = {
  color: "var(--primary)",
  background: "white",
  padding: "8px 12px",
  textDecoration: "none",
  borderRadius: 8,
  fontWeight: 700
};
