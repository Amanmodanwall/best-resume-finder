import React from "react";

export default function About() {
  return (
    <div className="max-w-3xl mx-auto p-6 text-center">
      <h2 className="text-2xl font-bold mb-4 text-accent">About Best Resume Finder</h2>
      <p className="text-slate-600 leading-relaxed">
        Best Resume Finder is a smart MERN-powered application that helps recruiters and teams
        quickly identify top resumes by parsing and ranking them based on skills, experience,
        and match score. Built using modern web technologies like React, Node.js, Express, and MongoDB Atlas.
      </p>
    </div>
  );
}
