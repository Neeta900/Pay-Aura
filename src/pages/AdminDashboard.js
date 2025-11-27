// src/pages/AdminDashboard.js (NO JSX) — FIXED UNUSED IMPORT WARNINGS
import React, { useEffect, useState } from "react";
import API from "../api";

export default function AdminDashboard() {
  const [tx, setTx] = useState([]);
  const [flags, setFlags] = useState([]);
  const [users, setUsers] = useState([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    try {
      const [txRes, flagsRes, usersRes] = await Promise.all([
        API.get('/admin/transactions'),
        API.get('/admin/flags'),
        API.get('/admin/users')
      ]);

      setTx(txRes.data);
      setFlags(flagsRes.data);
      setUsers(usersRes.data);

    } catch (err) {
      setMsg("Could not load admin data. Login as admin.");
    }
  }

  async function resolveFlag(id) {
    try {
      await API.post(`/admin/flags/${id}/resolve`, { resolvedBy: "Admin" });
      loadAll();
    } catch (err) {
      setMsg("Resolve failed.");
    }
  }

  /* STYLES */
  const box = { padding: 12, borderRadius: 8, background: "#fff", marginBottom: 8 };
  const flaggedBox = { padding: 12, borderRadius: 8, background: "#FFF1F2", marginBottom: 8 };

  return React.createElement(
    "div",
    { style: { maxWidth: 1100, margin: "28px auto", padding: 20 } },

    /* TITLE */
    React.createElement("h2", { style: { color: "var(--primary)", marginBottom: 10 } }, "Admin Dashboard"),

    /* GLOBAL MESSAGE */
    msg ? React.createElement("div", { style: { marginBottom: 12, color: "#b91c1c", fontWeight: 700 } }, msg) : null,

    /* FLAGGED USERS */
    React.createElement(
      "section",
      { style: { marginBottom: 20 } },
      React.createElement("h3", null, "Flagged Users"),
      flags.length === 0
        ? React.createElement("div", null, "No active flags.")
        : flags.map(f =>
            React.createElement(
              "div",
              { key: f._id, style: flaggedBox },
              React.createElement("div", { style: { fontWeight: 800, color: "#b91c1c" } }, f.user?.email || "unknown"),
              React.createElement("div", { style: { fontSize: 13, color: "#334155", marginTop: 4 } }, f.reason),
              React.createElement(
                "button",
                { className: "button", onClick: () => resolveFlag(f._id), style: { marginTop: 8 } },
                "Resolve"
              )
            )
          )
    ),

    /* ALL USERS */
    React.createElement(
      "section",
      { style: { marginBottom: 20 } },
      React.createElement("h3", null, "All Users"),
      users.map(u =>
        React.createElement(
          "div",
          { key: u._id, style: u.flagged ? flaggedBox : box },
          React.createElement("div", { style: { fontWeight: 700 } }, u.email),
          React.createElement("div", { style: { fontSize: 13, color: "#475569" } }, `Balance: ₹${u.balance}`),
          u.flagged
            ? React.createElement("div", { style: { color: "#b91c1c", fontWeight: 900, marginTop: 6 } }, "⚠ FLAGGED")
            : null
        )
      )
    ),

    /* TRANSACTIONS */
    React.createElement(
      "section",
      null,
      React.createElement("h3", null, "Recent Transactions"),
      tx.length === 0
        ? React.createElement("div", null, "No transactions yet.")
        : tx.map(t =>
            React.createElement(
              "div",
              { key: t._id, style: box },
              React.createElement("div", { style: { fontWeight: 700 } }, t.user?.email || "unknown"),
              React.createElement("div", { style: { fontSize: 13, color: "#475569" } }, new Date(t.createdAt).toLocaleString()),
              React.createElement("div", { style: { fontWeight: 800, marginTop: 4 } }, `₹ ${t.amount} — ${t.type}`)
            )
          )
    )
  );
}
