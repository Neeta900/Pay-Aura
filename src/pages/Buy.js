// src/pages/Buy.js (NO JSX)
import React, { useState } from "react";
import { Link } from "react-router-dom";
import API from "../api";

export default function Buy() {
  const [points, setPoints] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    const pts = Number(points);
    if (!pts || pts <= 0) { setMsg("Enter valid points."); return; }
    setLoading(true);
    try {
      await API.post("/buy", { points: pts });
      setMsg(`Successfully added ${pts} points!`);
      setPoints("");
    } catch (err) {
      setMsg(err?.response?.data?.error || "Purchase failed.");
    } finally { setLoading(false); }
  };

  return React.createElement("div", { style: wrap },
    React.createElement(Link, { to: "/dashboard", style: backArrow }, "←"),
    React.createElement("div", { className: "card", style: { textAlign: "center", padding: 24 } },
      React.createElement("h2", { style: title }, "Buy Points"),
      msg ? React.createElement("div", { style: msgBox }, msg) : null,
      React.createElement("form", { onSubmit: submit, style: form },
        React.createElement("label", { key: 1 }, "Points"),
        React.createElement("input", { key: 2, type: "number", placeholder: "Enter points...", value: points, onChange: (e) => setPoints(e.target.value), min: "1" }),
        React.createElement("button", { key: 3, className: "blue-btn", disabled: loading }, loading ? "Processing..." : "Buy Points")
      )
    )
  );
}

/* styles */
const wrap = { maxWidth: 480, margin: "40px auto", padding: 20, position: "relative" };
const backArrow = { position: "absolute", top: -10, left: -10, fontSize: 28, textDecoration: "none", color: "var(--primary)", fontWeight: 800, cursor: "pointer" };
const form = { display: "flex", flexDirection: "column", gap: 14 };
const title = { color: "var(--primary)", marginBottom: 14, fontWeight: 700 };
const msgBox = { padding: "10px 12px", background: "#E8EEFF", color: "#0A1A44", fontWeight: 600, borderRadius: 10, border: "1px solid rgba(10,26,68,0.15)", marginBottom: 16, textAlign: "center" };
