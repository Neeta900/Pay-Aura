// src/pages/Transfer.js (NO JSX)
import React, { useState } from "react";
import { Link } from "react-router-dom";
import API from "../api";

export default function Transfer() {
  const [toEmail, setToEmail] = useState("");
  const [points, setPoints] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const pts = Number(points);
    if (!toEmail || !pts || pts <= 0) { setMsg("Enter recipient email and valid points."); return; }
    setLoading(true);
    try {
      const res = await API.post("/transfer", { toEmail, points: pts });
      setMsg(`Transferred ${pts} points to ${res.data.receiver}.`);
      setToEmail(""); setPoints("");
    } catch (err) {
      setMsg(err?.response?.data?.error || "Transfer failed.");
    } finally { setLoading(false); }
  };

  return React.createElement("div", { style: wrap },
    React.createElement(Link, { to: "/dashboard", style: backArrow }, "←"),
    React.createElement("div", { className: "card", style: { padding: 24 } },
      React.createElement("h2", { style: title }, "Transfer Points"),
      msg ? React.createElement("div", { style: msgBox }, msg) : null,
      React.createElement("form", { onSubmit: submit, style: form },
        React.createElement("label", { key: 1 }, "Recipient Email"),
        React.createElement("input", { key: 2, type: "email", value: toEmail, placeholder: "Enter recipient email", onChange: (e) => setToEmail(e.target.value) }),
        React.createElement("label", { key: 3 }, "Points"),
        React.createElement("input", { key: 4, type: "number", value: points, placeholder: "Enter points", onChange: (e) => setPoints(e.target.value), min: "1" }),
        React.createElement("button", { key: 5, className: "blue-btn", disabled: loading }, loading ? "Sending..." : "Send Points")
      )
    )
  );
}

/* styles */
const wrap = { maxWidth: 480, margin: "40px auto", padding: 20, position: "relative" };
const backArrow = { position: "absolute", top: -10, left: -10, fontSize: 28, textDecoration: "none", color: "var(--primary)", fontWeight: 800, cursor: "pointer" };
const form = { display: "flex", flexDirection: "column", gap: 14 };
const title = { textAlign: "center", color: "var(--primary)", marginBottom: 16, fontWeight: 700 };
const msgBox = { padding: "10px 12px", background: "#E8EEFF", color: "#0A1A44", fontWeight: 600, borderRadius: 10, border: "1px solid rgba(10,26,68,0.15)", textAlign: "center", marginBottom: 16 };
