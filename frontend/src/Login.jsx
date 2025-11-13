// src/Login.jsx
import React from "react";
import "./Login.css";

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const redirectUri = import.meta.env.VITE_REDIRECT_URI;

const scopes = [
  "https://www.googleapis.com/auth/fitness.heart_rate.read",
  "https://www.googleapis.com/auth/fitness.activity.read",
  "https://www.googleapis.com/auth/fitness.body.read",
  "openid",
  "profile",
  "email",
].join(" ");

export default function Login() {
  function startAuth() {
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: scopes,
      access_type: "offline",
      include_granted_scopes: "true",
      prompt: "consent",
    });

    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
    window.location.href = authUrl;
  }

  return (
    <div className="login-container">
      <div className="login-box">
        <h1>Google Fit Integration</h1>
        <p>Connect your Google Fit account to view your fitness data.</p>
        <button onClick={startAuth}>🔗 Sign in with Google Fit</button>
      </div>
      <footer>Designed in <span>Dark Neon Mode</span></footer>
    </div>
  );
}
