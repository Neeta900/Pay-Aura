// src/pages/Home.js (NO JSX) — no center shape, clean hero + CTAs
import React from "react";
import { Link } from "react-router-dom";

export default function Home() {
  return React.createElement(
    "div",
    { style: wrap },
    [
      /* HERO */
      React.createElement(
        "header",
        { style: hero },
        React.createElement(
          "div",
          { style: heroInner },
          [
            React.createElement("h1", { style: heroTitle }, "Welcome to Pay Aura"),
            React.createElement(
              "p",
              { style: heroSubtitle },
              "A lightweight points wallet — buy points, send to friends and pay securely without exposing your bank details."
            ),

            /* CTA buttons */
            React.createElement(
              "div",
              { style: heroButtons },
              [
                React.createElement(Link, { key: "s", to: "/signup" }, React.createElement("button", { className: "button outline" }, "Get Started")),
                React.createElement(Link, { key: "l", to: "/login" }, React.createElement("button", { className: "button" }, "Sign In")),
                React.createElement(Link, { key: "d", to: "/dashboard" }, React.createElement("button", { className: "button ghost" }, "Dashboard"))
              ]
            )
          ]
        )
      ),

      /* MAIN: features & about */
      React.createElement(
        "main",
        { style: main },
        [
          React.createElement(
            "section",
            { style: features, key: "features" },
            [
              neatFeature("Fast & Private", "Buy points quickly and avoid repeated bank exposure."),
              neatFeature("Send Instantly", "Transfer points to friends using just their email."),
              neatFeature("Track Spend", "View transaction history and manage your balance.")
            ]
          ),

          React.createElement(
            "section",
            { style: about, key: "about" },
            React.createElement(
              "div",
              { style: aboutInner, className: "card" },
              [
                React.createElement("h3", { style: { color: "var(--primary)" } }, "Why Payaura?"),
                React.createElement(
                  "p",
                  { style: { lineHeight: 1.7, color: "var(--text)" } },
                  "Payaura keeps payments light and private — perfect for splitting bills, small purchases, and sending pocket money. Designed to be simple, secure and pleasing to use."
                ),
                React.createElement(
                  "div",
                  { style: { marginTop: 14, display: "flex", gap: 10, flexWrap: "wrap" } },
                  React.createElement(Link, { to: "/signup" }, React.createElement("button", { className: "button" }, "Create free account")),
                  React.createElement(Link, { to: "/dashboard" }, React.createElement("button", { className: "button outline" }, "Explore Dashboard"))
                )
              ]
            )
          )
        ]
      ),

      /* FOOTER */
      React.createElement(
        "footer",
        { style: footer },
        React.createElement("div", { style: footerInner }, `© ${new Date().getFullYear()} Payaura — built with care.`)
      )
    ]
  );
}

function neatFeature(title, text) {
  return React.createElement(
    "div",
    { style: featureCard },
    [
      React.createElement("div", { style: featureIcon, key: "ic" }, React.createElement("div", { style: featureDot })),
      React.createElement("div", { key: "tx", style: { flex: 1 } },
        React.createElement("h4", { style: featureTitle }, title),
        React.createElement("p", { style: featureText }, text)
      )
    ]
  );
}

/* ---------------- STYLES ---------------- */
const wrap = { minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--bg)" };

const hero = { background: "linear-gradient(90deg, rgba(10,26,68,0.98) 0%, rgba(30,58,138,0.95) 100%)", color: "white", padding: "56px 20px" };
const heroInner = { maxWidth: 980, margin: "0 auto", textAlign: "center" };
const heroTitle = { fontSize: 36, margin: 0, fontWeight: 800, letterSpacing: "-0.3px" };
const heroSubtitle = { marginTop: 12, fontSize: 16, maxWidth: 720, marginLeft: "auto", marginRight: "auto", color: "rgba(255,255,255,0.92)" };
const heroButtons = { marginTop: 18, display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" };

const main = { maxWidth: 980, margin: "36px auto", padding: "0 20px 60px" };
const features = { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 16, marginBottom: 24 };
const featureCard = { background: "white", padding: 18, borderRadius: 12, textAlign: "left", boxShadow: "0 8px 24px rgba(10,26,68,0.06)", display: "flex", gap: 12, alignItems: "flex-start" };
const featureIcon = { width: 44, height: 44, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", background: "#F5F8FF", flexShrink: 0 };
const featureDot = { width: 18, height: 18, borderRadius: 6, background: "#0A1A44" };
const featureTitle = { color: "var(--primary)", margin: 0, fontSize: 16, fontWeight: 700 };
const featureText = { color: "var(--text)", marginTop: 6, fontSize: 14, lineHeight: 1.55 };

const about = { marginTop: 6 };
const aboutInner = { padding: 18 };

const footer = { marginTop: "auto", background: "transparent", padding: "18px 0" };
const footerInner = { maxWidth: 980, margin: "0 auto", padding: 20, textAlign: "center", color: "var(--primary)" };
