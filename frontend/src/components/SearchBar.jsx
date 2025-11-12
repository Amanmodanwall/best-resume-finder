// src/components/SearchBar.jsx
import React, { useState } from "react";

export default function SearchBar({ onSearch, loading = false, hero = false }) {
  const [q, setQ] = useState("");
  const [skillInput, setSkillInput] = useState("");
  const [skills, setSkills] = useState([]);
  const [minExp, setMinExp] = useState("");

  function addSkill() {
    const s = skillInput.trim();
    if (!s) return;
    if (!skills.includes(s)) setSkills(prev => [...prev, s]);
    setSkillInput("");
  }

  function removeSkill(s) {
    setSkills(prev => prev.filter(x => x !== s));
  }

  function submit(e) {
    e && e.preventDefault();
    onSearch && onSearch({ q, skills, minExp: parseInt(minExp || "0", 10) });
  }

  if (hero) {
    return (
      <form onSubmit={submit} className="bg-white/6 border border-white/6 rounded-2xl p-6 shadow-lg flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Search by job description, keywords, or resume text..."
            className="flex-1 p-4 bg-transparent border border-white/10 rounded-md text-white placeholder:text-slate-300 focus:ring-2 focus:ring-[#6366f1]/40"
          />

          <input
            value={minExp}
            onChange={e => setMinExp(e.target.value)}
            placeholder="Min years"
            type="number"
            className="w-28 p-3 bg-transparent border border-white/10 rounded-md text-white placeholder:text-slate-300"
          />

          <button className="btn-gradient" type="submit" disabled={loading}>
            {loading ? "Searching..." : "Find Resumes"}
          </button>
        </div>

        <div className="flex items-center gap-3">
          <input
            value={skillInput}
            onChange={e => setSkillInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault() || addSkill())}
            placeholder="Add skill (press Enter)"
            className="p-2 bg-transparent border border-white/6 rounded-md text-white placeholder:text-slate-300"
          />
          <button type="button" onClick={addSkill} className="px-3 py-2 border rounded-md text-white/90">Add Skill</button>

          <div className="flex gap-2 ml-4 flex-wrap">
            {skills.map(s => (
              <span key={s} className="px-3 py-1 bg-white/8 rounded-full text-white text-xs flex items-center gap-2">
                {s}
                <button onClick={() => removeSkill(s)} type="button" className="text-xs text-white/60">✕</button>
              </span>
            ))}
          </div>
        </div>
      </form>
    );
  }

  // small inline search (not hero)
  return (
    <form onSubmit={submit} className="flex items-center gap-2">
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search..." className="input" />
      <button className="btn-gradient px-3 py-2" type="submit">{loading ? "..." : "Search"}</button>
    </form>
  );
}
