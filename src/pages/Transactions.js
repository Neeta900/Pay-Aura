// src/pages/Transactions.js (NO JSX)
import React, { useEffect, useState } from "react";
import API from "../api";
import { Link } from "react-router-dom";

export default function Transactions() {
  const [tx, setTx] = useState([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    API.get("/transactions").then(res => setTx(res.data)).catch(() => setMsg("Could not load transactions."));
  }, []);

  return React.createElement("div", { style: { maxWidth: 980, margin: "36px auto", padding: 20 } },
    React.createElement("div", { className: "card" },
      React.createElement("h2", { style: { textAlign: "center", color: "var(--primary)", marginBottom: 12 } }, "Transactions"),
      msg ? React.createElement("div", { style: msgBox }, msg) : null,
      tx.length === 0 ? React.createElement("div", { style: { textAlign: "center", padding: 30, color: "var(--primary)" } },
        "No transactions yet.", React.createElement("div", { style: { marginTop: 12 } }, React.createElement(Link, { to: "/buy" }, React.createElement("button", { className: "button" }, "Buy Points"))))
        : React.createElement("div", { style: { display: "grid", gap: 10 } }, tx.map(t => React.createElement("div", { key: t._id, style: txRow },
          React.createElement("div", null, React.createElement("div", { style: { fontWeight: 700, color: "var(--primary)" } }, t.type), React.createElement("div", { style: { color: "#314155", fontSize: 13 } }, new Date(t.createdAt).toLocaleString())),
          React.createElement("div", { style: { textAlign: "right" } }, React.createElement("div", { style: { fontWeight: 800 } }, `₹ ${t.amount}`), React.createElement("div", { style: { fontSize: 13, color: "#3b4a63" } }, t.description)))
        ))
    )
  );
}

const msgBox = { padding: "10px 12px", background: "#E8EEFF", color: "#0A1A44", fontWeight: 600, borderRadius: 10, border: "1px solid rgba(10,26,68,0.15)", textAlign: "center", marginBottom: 12 };
const txRow = { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 14px", borderRadius: 10, background: "#fff", border: "1px solid #eef6ff" };
