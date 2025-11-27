// src/pages/Signup.js (NO JSX)
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../api";

export default function Signup() {
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) { setMsg("All fields are required."); return; }
    setLoading(true);
    try {
      await API.post("/register", { name, email, password });
      setMsg("Account created. Redirecting to dashboard...");
      setTimeout(() => nav("/dashboard"), 900);
    } catch (err) {
      setMsg(err?.response?.data?.error || "Signup failed.");
    } finally { setLoading(false); }
  };

  return React.createElement(
    "div",
    { style: { maxWidth: 560, margin: "36px auto", padding: 20 } },
    React.createElement("div", { className: "card" },
      React.createElement("h2", { style: { textAlign: "center", color: "var(--primary)", marginBottom: 8 } }, "Create an account"),
      msg ? React.createElement("div", { style: msgBox }, msg) : null,
      React.createElement("form", { onSubmit: submit, style: { display: "flex", flexDirection: "column", gap: 10 } },
        React.createElement("label", null, "Name"),
        React.createElement("input", { value: name, onChange: e => setName(e.target.value), required: true }),
        React.createElement("label", null, "Email"),
        React.createElement("input", { value: email, onChange: e => setEmail(e.target.value), type: "email", required: true }),
        React.createElement("label", null, "Password"),
        React.createElement("input", { value: password, onChange: e => setPassword(e.target.value), type: "password", required: true }),
        React.createElement("button", { className: "button", type: "submit", disabled: loading }, loading ? "Creating..." : "Create account")
      ),
      React.createElement("p", { style: { marginTop: 12, textAlign: "center" } }, "Already have an account? ", React.createElement(Link, { to: "/login" }, "Sign in"))
    )
  );
}

/* msgBox style */
const msgBox = { padding: "10px 12px", background: "#E8EEFF", color: "#0A1A44", fontWeight: 600, borderRadius: 10, border: "1px solid rgba(10,26,68,0.15)", textAlign: "center", marginBottom: 12 };
