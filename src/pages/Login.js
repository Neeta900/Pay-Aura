// src/pages/Login.js (NO JSX) — redirects admin to /admin
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../api";

export default function Login() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!email || !password) { setMsg("Please enter email and password."); return; }
    setLoading(true);
    try {
      const res = await API.post("/login", { email, password });
      const user = res.data.user;
      // store minimal info if you use localStorage
      localStorage.setItem("userId", user.id);
      localStorage.setItem("userEmail", user.email);
      if (user.isAdmin) {
        // go to admin dashboard
        nav("/admin");
      } else {
        nav("/dashboard");
      }
    } catch (err) {
      setMsg(err?.response?.data?.error || "Login failed.");
    } finally { setLoading(false); }
  };

  return React.createElement(
    "div",
    { style: wrap },
    React.createElement(
      "div",
      { className: "card", style: { padding: 24 } },
      React.createElement("h2", { style: title }, "Login"),
      msg ? React.createElement("div", { style: msgBox }, msg) : null,
      React.createElement("form", { onSubmit: submit, style: form },
        React.createElement("label", null, "Email"),
        React.createElement("input", { type: "text", placeholder: "Enter email", value: email, onChange: (e) => setEmail(e.target.value) }),
        React.createElement("label", null, "Password"),
        React.createElement("input", { type: "password", placeholder: "Enter password", value: password, onChange: (e) => setPassword(e.target.value) }),
        React.createElement("button", { className: "button", disabled: loading }, loading ? "Logging in..." : "Login")
      ),
      React.createElement("p", { style: { marginTop: 12 } }, "New user? ", React.createElement(Link, { to: "/signup" }, "Create an account"))
    )
  );
}

/* styles */
const wrap = { maxWidth: 480, margin: "40px auto", padding: 20 };
const form = { display: "flex", flexDirection: "column", gap: 12 };
const title = { textAlign: "center", color: "var(--primary)", marginBottom: 16 };
const msgBox = { padding: "10px 12px", background: "#E8EEFF", color: "#0A1A44", fontWeight: 600, borderRadius: 10, border: "1px solid rgba(10,26,68,0.15)", textAlign: "center", marginBottom: 16 };
