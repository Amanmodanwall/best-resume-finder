import React from "react";
import Header from "../components/Header";
import UploadForm from "../components/UploadForm";
import SearchBar from "../components/SearchBar";
import ResultsGrid from "../components/ResultsGrid";

export default function Home({ onSearch, results, loadingSearch, onUploaded }) {
  return (
    <div>
      <Header />
      <main className="max-w-6xl mx-auto p-6">
        <section className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-1 space-y-6">
            <div className="p-4 bg-white rounded-lg shadow-card">
              <h3 className="text-lg font-semibold mb-3">Upload Resume</h3>
              <UploadForm onUploaded={onUploaded} />
            </div>

            <div className="p-4 bg-white rounded-lg shadow-card">
              <h3 className="text-lg font-semibold mb-3">Filters</h3>
              <SearchBar onSearch={onSearch} loading={loadingSearch}/>
            </div>
          </div>

          <div className="md:col-span-2">
            <ResultsGrid results={results} loading={loadingSearch} />
          </div>
        </section>
      </main>
    </div>
  );
}
