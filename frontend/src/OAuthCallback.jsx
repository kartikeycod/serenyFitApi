// src/OAuthCallback.jsx
import React, { useEffect, useState } from "react";

const redirectUri = import.meta.env.VITE_REDIRECT_URI;
const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export default function OAuthCallback() {
  const [msg, setMsg] = useState("Authorizing... please wait");

  useEffect(() => {
    async function handleAuthResponse() {
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");
      const error = params.get("error");

      if (error) {
        setMsg("Error: " + error);
        return;
      }

      if (!code) {
        setMsg("No authorization code found in redirect URL.");
        return;
      }

      try {
        const backendURL = "http://localhost:5000/exchange-token";

        const res = await fetch(backendURL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            code: code,
            redirect_uri: redirectUri,
          }),
        });

        const data = await res.json();

        if (!res.ok) {
          setMsg("Token exchange failed: " + JSON.stringify(data));
          return;
        }

        // Save tokens
        sessionStorage.setItem("google_tokens", JSON.stringify(data));

        setMsg("✅ Authorization successful! Redirecting...");

        setTimeout(() => {
          window.history.replaceState({}, document.title, "/");
          window.location.href = "/";
        }, 1500);
      } catch (err) {
        setMsg("Network error: " + err.message);
      }
    }

    handleAuthResponse();
  }, []);

  return (
    <div
      style={{
        height: "100vh",
        background:
          "linear-gradient(135deg, #020202 0%, #041021 40%, #001a33 100%)",
        color: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        textAlign: "center",
        fontFamily: "Poppins, sans-serif",
      }}
    >
      <h1
        style={{
          fontSize: "2rem",
          background:
            "linear-gradient(to right, #00bfff, #33ccff, #0099ff)",
          WebkitBackgroundClip: "text",
          color: "transparent",
          marginBottom: "1rem",
        }}
      >
        Google Fit Authentication
      </h1>
      <p style={{ color: "#bbb", fontSize: "1.1rem" }}>{msg}</p>
    </div>
  );
}
