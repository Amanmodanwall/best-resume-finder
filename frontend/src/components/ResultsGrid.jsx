// src/components/ResultsGrid.jsx
import React from "react";
import ResultCard from "./ResultCard";

export default function ResultsGrid({ results = [], loading }) {
  if (loading) {
    return <div className="p-6 resume-card">Loading results…</div>;
  }
  if (!results.length) {
    return (
      <div className="p-6 resume-card">
        <div className="text-center text-slate-300">No results. Upload resumes and search.</div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2">
      {results.map(r => <ResultCard key={r._id} r={r} />)}
    </div>
  );
}
