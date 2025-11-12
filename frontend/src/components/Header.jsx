// src/components/Header.jsx
import React from "react";
import ThemeToggle from "./ThemeToggle";
import logoImg from "../assets/logo.svg"; // if you created this file earlier

export default function Header() {
  return (
    <header className="app-header">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 flex items-center justify-center rounded-full bg-gradient-to-br from-[#2b6cb0] to-[#7c3aed] shadow-md">
          {/* if logo file exists, show it; else text */}
          {logoImg ? <img src={logoImg} alt="logo" className="w-8 h-8" /> : <div className="text-white font-bold">BR</div>}
        </div>

        <div>
          <h1 className="text-lg font-bold">Best Resume Finder</h1>
          <div className="text-sm text-white/80">Smart, fast, and pretty — find the best resumes in seconds</div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="text-sm text-white/80 hidden md:block">Connected: <span className="font-medium text-white">Atlas</span></div>
        <ThemeToggle />
      </div>
    </header>
  );
}
