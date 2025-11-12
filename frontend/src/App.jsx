// src/App.jsx
import React, { useState } from "react";
import Header from "./components/Header";
import UploadForm from "./components/UploadForm";
import ResultsGrid from "./components/ResultsGrid";
import SearchBar from "./components/SearchBar";
import api from "./lib/api";

export default function App() {
  const [results, setResults] = useState([]);
  const [loadingSearch, setLoadingSearch] = useState(false);

  async function handleSearch({ q, skills, minExp, location, company } = {}) {
    setLoadingSearch(true);
    try {
      const params = new URLSearchParams();
      if (q) params.append("q", q);
      if (skills && skills.length) params.append("skills", skills.join(","));
      if (minExp) params.append("minExp", minExp);
      if (location) params.append("location", location);
      if (company) params.append("company", company);

      // backend endpoint: /api/search?...
      const res = await api.get(`/search?${params.toString()}`);
      setResults(res.data.results || []);
    } catch (err) {
      console.error("Search failed:", err);
      alert("Search failed — check console for details.");
    } finally {
      setLoadingSearch(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#041021] via-[#07102a] to-[#041423]">
      <Header />

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Hero search */}
        <div className="mb-8">
          <SearchBar onSearch={handleSearch} loading={loadingSearch} hero />
        </div>

        <section className="grid lg:grid-cols-3 gap-8">
          {/* Left column: Upload + Filters */}
          <div className="space-y-6 lg:col-span-1">
            <div className="resume-card">
              <h3 className="section-title text-slate-100/90">Upload Resume</h3>
              <UploadForm onUploaded={() => alert("Uploaded — run a search")} />
            </div>

            {/* Filters with Apply button */}
            <div className="resume-card">
              <h3 className="section-title text-slate-100/90">Filters</h3>

              <FiltersPanel onApply={handleSearch} />
            </div>
          </div>

          {/* Right column: Results */}
          <div className="lg:col-span-2">
            <div className="resume-card mb-4">
              <div className="text-slate-200">Search Results</div>
              <div className="mt-2 text-sm text-slate-400">Top matching resumes will appear here.</div>
            </div>

            <ResultsGrid results={results} loading={loadingSearch} />
          </div>
        </section>
      </main>
    </div>
  );
}

/* FiltersPanel component in the same file for convenience */
function FiltersPanel({ onApply }) {
  const [q, setQ] = useState("");
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState("");
  const [minExp, setMinExp] = useState("");
  const [location, setLocation] = useState("");
  const [company, setCompany] = useState("");

  function addSkill() {
    const s = skillInput.trim();
    if (!s) return;
    if (!skills.includes(s)) setSkills(prev => [...prev, s]);
    setSkillInput("");
  }
  function removeSkill(s) { setSkills(prev => prev.filter(x => x !== s)); }

  function apply() {
    onApply({ q, skills, minExp: minExp ? parseInt(minExp, 10) : 0, location, company });
  }

  return (
    <div className="space-y-3">
      <label className="text-sm text-slate-300">Keywords</label>
      <input value={q} onChange={e => setQ(e.target.value)} className="input" placeholder="JD or keywords"/>

      <label className="text-sm text-slate-300">Skills</label>
      <div className="flex gap-2">
        <input value={skillInput} onChange={e => setSkillInput(e.target.value)} onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addSkill())} className="input" placeholder="Add skill"/>
        <button onClick={addSkill} className="btn-gradient">Add</button>
      </div>
      <div className="flex gap-2 flex-wrap">
        {skills.map(s => (
          <span key={s} className="px-2 py-1 bg-white/6 rounded-full text-sm flex items-center gap-2">
            {s} <button onClick={() => removeSkill(s)} className="text-xs">✕</button>
          </span>
        ))}
      </div>

      <label className="text-sm text-slate-300">Min years exp</label>
      <input value={minExp} onChange={e => setMinExp(e.target.value)} type="number" className="input" placeholder="e.g. 2"/>

      <label className="text-sm text-slate-300">Location</label>
      <input value={location} onChange={e => setLocation(e.target.value)} className="input" placeholder="City, Country"/>

      <label className="text-sm text-slate-300">Company</label>
      <input value={company} onChange={e => setCompany(e.target.value)} className="input" placeholder="Company name"/>

      <div className="mt-3 flex gap-3">
        <button onClick={apply} className="btn-gradient">Apply Filters</button>
        <button onClick={() => { setQ(""); setSkills([]); setMinExp(""); setLocation(""); setCompany(""); }} className="px-3 py-1 border rounded text-sm">Reset</button>
      </div>
    </div>
  );
}
