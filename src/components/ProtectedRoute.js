// src/components/ProtectedRoute.js (NO JSX)
import React, { useEffect, useState } from "react";
import API from "../api";
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children }) {
  const [loading, setLoading] = useState(true);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    let mounted = true;
    API.get("/whoami")
      .then(() => { if (mounted) setOk(true); })
      .catch(() => { if (mounted) setOk(false); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  if (loading) {
    return React.createElement(
      "div",
      { style: { maxWidth: 700, margin: "60px auto", textAlign: "center" } },
      React.createElement("div", { className: "card", style: { padding: 24 } }, React.createElement("div", { style: { fontWeight: 700, color: "var(--primary)" } }, "Checking session…"))
    );
  }

  if (!ok) return React.createElement(Navigate, { to: "/login", replace: true });

  return children;
}
