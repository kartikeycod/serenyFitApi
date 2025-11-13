// src/App.jsx
import React, { useState, useEffect } from "react";
import Login from "./Login";
import OAuthCallback from "./OAuthCallback";
import "./App.css";

export default function App() {
  const [view, setView] = useState(
    window.location.pathname === "/oauth-callback" ? "callback" : "home"
  );

  const [tokens, setTokens] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  // Load tokens from sessionStorage
  useEffect(() => {
    const stored = sessionStorage.getItem("google_tokens");
    if (stored) setTokens(JSON.parse(stored));
  }, []);

  // ⭐ Fetch ALL Google Fit data
  async function fetchAllData() {
    if (!tokens?.access_token) {
      alert("Please sign in first!");
      return;
    }

    setLoading(true);

    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;

    const body = {
      aggregateBy: [
        { dataTypeName: "com.google.heart_rate.bpm" },
        { dataTypeName: "com.google.step_count.delta" },
        { dataTypeName: "com.google.calories.expended" },
        { dataTypeName: "com.google.distance.delta" },
        { dataTypeName: "com.google.activity.segment" },
        { dataTypeName: "com.google.sleep.segment" },
        { dataTypeName: "com.google.weight" },
        { dataTypeName: "com.google.height" }
      ],
      startTimeMillis: (now - oneDay).toString(),
      endTimeMillis: now.toString(),
    };

    try {
      const res = await fetch(
        "https://www.googleapis.com/fitness/v1/users/me/dataset:aggregate",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${tokens.access_token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        }
      );

      const raw = await res.json();
      console.log("Google Fit raw:", raw);

      const buckets = raw.bucket || [];
      const result = {
        heartRate: null,
        steps: 0,
        calories: 0,
        distance: 0,
        activityMinutes: 0,
        sleepMinutes: 0,
        weight: null,
        height: null,
      };

      buckets.forEach((bucket) => {
        bucket.dataset.forEach((set) => {
          const points = set.point || [];

          // Heart Rate
          if (set.dataTypeName === "com.google.heart_rate.bpm") {
            if (points.length > 0) {
              const avg =
                points.reduce((a, p) => a + p.value[0].fpVal, 0) /
                points.length;
              result.heartRate = avg.toFixed(1);
            }
          }

          // Steps
          if (set.dataTypeName === "com.google.step_count.delta") {
            points.forEach((p) => (result.steps += p.value[0].intVal));
          }

          // Calories
          if (set.dataTypeName === "com.google.calories.expended") {
            points.forEach((p) => (result.calories += p.value[0].fpVal));
          }

          // Distance
          if (set.dataTypeName === "com.google.distance.delta") {
            points.forEach((p) => (result.distance += p.value[0].fpVal));
          }

          // Activity Minutes
          if (set.dataTypeName === "com.google.activity.segment") {
            points.forEach((p) => {
              const mins = (p.endTimeNanos - p.startTimeNanos) / 1e9 / 60;
              result.activityMinutes += mins;
            });
          }

          // Sleep
          if (set.dataTypeName === "com.google.sleep.segment") {
            points.forEach((p) => {
              const mins = (p.endTimeNanos - p.startTimeNanos) / 1e9 / 60;
              result.sleepMinutes += mins;
            });
          }

          // Weight
          if (set.dataTypeName === "com.google.weight") {
            if (points.length > 0) result.weight = points[0].value[0].fpVal;
          }

          // Height
          if (set.dataTypeName === "com.google.height") {
            if (points.length > 0) result.height = points[0].value[0].fpVal;
          }
        });
      });

      setData(result);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch Google Fit data");
    }

    setLoading(false);
  }

  function logout() {
    sessionStorage.removeItem("google_tokens");
    setTokens(null);
    setData(null);
  }

  if (view === "callback") return <OAuthCallback />;

  return (
    <div className="dashboard">
      {!tokens ? (
        <Login />
      ) : (
        <>
          <h1 className="title">Google Fit Dashboard</h1>
          <p className="subtitle">Your daily health overview</p>

          <button className="btn-fetch" onClick={fetchAllData}>
            {loading ? "Fetching..." : "Refresh Data"}
          </button>

          {data && (
            <div className="grid">
              {renderCard("❤️ Heart Rate", data.heartRate ? `${data.heartRate} bpm` : "No data")}
              {renderCard("👣 Steps", data.steps)}
              {renderCard("🔥 Calories", data.calories.toFixed(1))}
              {renderCard("📏 Distance", (data.distance / 1000).toFixed(2) + " km")}
              {renderCard("🏃 Activity", Math.round(data.activityMinutes) + " min")}
              {renderCard("😴 Sleep", Math.round(data.sleepMinutes) + " min")}
              {renderCard("⚖ Weight", data.weight ? data.weight + " kg" : "N/A")}
              {renderCard("📐 Height", data.height ? data.height + " m" : "N/A")}
            </div>
          )}

          <button className="btn-logout" onClick={logout}>Logout</button>
        </>
      )}
    </div>
  );
}

function renderCard(title, value) {
  return (
    <div className="card">
      <h3 className="card-title">{title}</h3>
      <p className="card-value">{value}</p>
    </div>
  );
}
