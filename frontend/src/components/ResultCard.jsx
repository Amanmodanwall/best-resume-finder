// src/components/ResultCard.jsx
import React, { useState } from "react";
import { FaDownload, FaEye, FaTimes } from "react-icons/fa";
import api from "../lib/api";
import formatScore from "../utils/formatScore";

const fileMeta = (name, type) => {
  const ext = name.split(".").pop()?.toLowerCase() || "";
  if (type?.includes("image") || ["png","jpg","jpeg","gif","svg"].includes(ext)) return { label: "Image", color: "from-rose-400 to-amber-300" };
  if (type === "application/pdf" || ext === "pdf") return { label: "PDF", color: "from-red-400 to-orange-400" };
  if (type.includes("word") || ["doc","docx"].includes(ext)) return { label: "DOC", color: "from-sky-400 to-indigo-400" };
  return { label: ext.toUpperCase() || "FILE", color: "from-emerald-300 to-teal-400" };
};

export default function ResultCard({ r }) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [message, setMessage] = useState(null);
  const meta = fileMeta(r.originalname || "file", r.mimeType || r.mimetype || "");

  async function download() {
    setMessage(null);
    setDownloading(true);
    try {
      // request the file as blob
      const res = await api.get(`/resumes/${r._id}/download`, { responseType: "blob" });
      // success: create a link and download
      const blob = new Blob([res.data], { type: res.headers["content-type"] || "application/octet-stream" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = r.originalname || "resume";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      setMessage("Download started");
    } catch (err) {
      console.error("Download failed:", err);
      setMessage("Download failed — check console / network tab (CORS?)");
      // debug hint: if CORS is the issue, the network console will show it.
    } finally {
      setDownloading(false);
      setTimeout(() => setMessage(null), 3500);
    }
  }

  return (
    <div className="bg-white/6 p-5 rounded-2xl resume-card">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className={`p-3 rounded-lg text-white bg-gradient-to-br ${meta.color}`}>
            {/* colored chip */}
            <span className="text-sm font-bold">{(meta.label || "FILE").slice(0,3)}</span>
          </div>

          <div>
            <h4 className="text-lg font-semibold text-slate-100">{r.originalname || "Resume"}</h4>
            <div className="text-xs text-slate-400">{r.email || "—"}</div>
            <div className="text-sm text-slate-300 mt-2">Exp: <span className="font-medium">{r.yearsExperience || 0} yrs</span></div>
          </div>
        </div>

        <div className="text-right">
          <div className="inline-flex items-center gap-2">
            <div className="text-xs text-slate-400">Match</div>
            <div className="px-3 py-1 rounded-full text-xs font-semibold text-white" style={{ background: "linear-gradient(90deg,#7c3aed,#06b6d4)" }}>
              {formatScore(r.score)}
            </div>
          </div>

          <div className="mt-2 w-36">
            <div className="bg-white/6 h-2 rounded overflow-hidden">
              <div className="h-2" style={{ width: `${Math.round((r.score||0)*100)}%`, background: 'linear-gradient(90deg,#7c3aed,#06b6d4)' }} />
            </div>
            <div className="text-xs text-slate-400 mt-1">{Math.round((r.score||0)*100)}%</div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {(r.skills||[]).slice(0,6).map((s, i) => <span key={i} className="text-xs px-2 py-1 rounded bg-white/6 text-slate-200">{s}</span>)}
      </div>

      <div className="mt-4 flex items-center justify-between border-t pt-3">
        <div className="text-xs text-slate-400">Preview</div>

        <div className="flex items-center gap-2">
          <button onClick={() => setPreviewOpen(true)} className="px-3 py-1 border rounded text-sm">View</button>
          <button onClick={download} disabled={downloading} className="px-3 py-1 bg-gradient-to-r from-accent to-primary text-white rounded flex items-center gap-2">
            {downloading ? "..." : <><FaDownload /> Download</>}
          </button>
        </div>
      </div>

      {message && <div className="mt-3 text-sm text-slate-300">{message}</div>}

      {previewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white/6 w-full max-w-3xl rounded-xl overflow-auto">
            <div className="p-4 border-b flex justify-between items-center">
              <h3 className="font-semibold text-slate-100">{r.originalname}</h3>
              <button onClick={() => setPreviewOpen(false)} className="text-slate-200"><FaTimes/></button>
            </div>
            <div className="p-4 whitespace-pre-wrap text-sm text-slate-200 max-h-[70vh] overflow-auto">
              {r.content || "No preview available"}
            </div>
            <div className="p-4 text-right border-t">
              <button onClick={() => setPreviewOpen(false)} className="px-3 py-1 bg-gradient-to-r from-accent to-primary text-white rounded">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
