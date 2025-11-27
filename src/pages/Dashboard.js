// src/pages/Dashboard.js (NO JSX)
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api";

export default function Dashboard() {
  const [balance, setBalance] = useState("...");
  const [msg, setMsg] = useState("");

  const load = async () => {
    try {
      const res = await API.get("/balance");
      setBalance(res.data.balance);
    } catch (err) {
      setMsg("Unable to load balance.");
    }
  };

  useEffect(() => { load(); }, []);

  return React.createElement(
    "div",
    { style: wrapper },
    React.createElement("div", { style: card },
      React.createElement("h2", { style: title }, "Dashboard"),
      msg ? React.createElement("div", { style: msgBox }, msg) : null,
      React.createElement("div", { style: balanceCard },
        React.createElement("div", { style: balanceLabel }, "Your Balance"),
        React.createElement("div", { style: balanceValue }, `₹ ${balance}`)
      ),
      React.createElement("div", { style: buttonGroup },
        React.createElement(Link, { to: "/buy" }, React.createElement("button", { className: "dashboard-btn" }, "Buy Points")),
        React.createElement(Link, { to: "/transfer" }, React.createElement("button", { className: "dashboard-btn" }, "Transfer")),
        React.createElement(Link, { to: "/transactions" }, React.createElement("button", { className: "dashboard-btn" }, "Transactions"))
      )
    )
  );
}

/* styles */
const wrapper = { maxWidth: 700, margin: "40px auto", padding: 20 };
const card = { padding: 24, borderRadius: 14, background: "var(--card)", boxShadow: "0 8px 22px rgba(10,26,68,0.10)" };
const title = { textAlign: "center", color: "var(--primary)", marginBottom: 20, fontWeight: 800, fontSize: 26 };
const msgBox = { padding: "12px 14px", background: "#E8EEFF", color: "#0A1A44", fontWeight: 600, borderRadius: 10, textAlign: "center", border: "1px solid rgba(10,26,68,0.15)", marginBottom: 18 };
const balanceCard = { background: "linear-gradient(135deg, #0A1A44 0%, #1E3A8A 100%)", color: "white", borderRadius: 18, padding: "28px 20px", textAlign: "center", marginBottom: 26, boxShadow: "0 8px 16px rgba(10,26,68,0.25)" };
const balanceLabel = { fontSize: 16, opacity: 0.9, marginBottom: 6, fontWeight: 500 };
const balanceValue = { fontSize: 40, fontWeight: 800, letterSpacing: "1px" };
const buttonGroup = { display: "flex", flexDirection: "column", gap: 14 };
