// src/main.jsx
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

// Ensure default theme = dark
// we set the documentElement class immediately so Tailwind 'dark' styles apply at first paint
if (!document.documentElement.classList.contains("dark")) {
  document.documentElement.classList.add("dark");
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
