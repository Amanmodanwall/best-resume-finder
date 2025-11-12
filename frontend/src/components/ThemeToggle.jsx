// src/components/ThemeToggle.jsx
import React, { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [dark, setDark] = useState(() => {
    try {
      return document.documentElement.classList.contains("dark");
    } catch { return false; }
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    // persist preference
    try { localStorage.setItem("brf:dark", dark ? "1" : "0"); } catch {}
  }, [dark]);

  // load saved preference once
  useEffect(() => {
    try {
      const saved = localStorage.getItem("brf:dark");
      if (saved === "1") setDark(true);
      if (saved === "0") setDark(false);
    } catch {}
  }, []);

  return (
    <button
      onClick={() => setDark(prev => !prev)}
      className="px-3 py-1 rounded-md border border-white/10 text-sm"
      aria-pressed={dark}
      title={dark ? "Switch to light" : "Switch to dark"}
    >
      {dark ? "🌙 Dark" : "☀️ Light"}
    </button>
  );
}
