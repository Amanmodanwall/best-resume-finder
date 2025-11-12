// src/components/UploadForm.jsx
import React, { useRef, useState, useCallback } from "react";
import {
  FaCloudUploadAlt,
  FaFilePdf,
  FaFileAlt,
  FaFileWord,
  FaFileImage,
  FaTimes,
  FaCheck,
} from "react-icons/fa";
import api from "../lib/api";

/* small helpers */
const humanFileSize = (size) => {
  if (!size) return "";
  const i = Math.floor(Math.log(size) / Math.log(1024));
  const sizes = ["B","KB","MB","GB"];
  return (size / Math.pow(1024, i)).toFixed(1) + " " + sizes[i];
};

const fileMeta = (name, type) => {
  const ext = name.split(".").pop()?.toLowerCase() || "";
  if (type.includes("image") || ["png","jpg","jpeg","gif","svg"].includes(ext)) {
    return { icon: <FaFileImage />, label: "Image", color: "from-rose-400 to-amber-300" };
  }
  if (type === "application/pdf" || ext === "pdf") {
    return { icon: <FaFilePdf />, label: "PDF", color: "from-red-400 to-orange-400" };
  }
  if (type.includes("word") || ["doc","docx"].includes(ext)) {
    return { icon: <FaFileWord />, label: "DOC", color: "from-sky-400 to-indigo-400" };
  }
  // default text
  return { icon: <FaFileAlt />, label: ext.toUpperCase() || "FILE", color: "from-emerald-300 to-teal-400" };
};

export default function UploadForm({ onUploaded }) {
  const inputRef = useRef();
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState(null);
  const [message, setMessage] = useState("");

  const reset = () => {
    setFile(null); setProgress(0); setUploading(false); setStatus(null); setMessage("");
    if (inputRef.current) inputRef.current.value = null;
  };

  const openPicker = (e) => {
    e.preventDefault();
    inputRef.current && inputRef.current.click();
  };

  const onChange = (e) => {
    const f = e.target.files?.[0];
    if (f) { setFile(f); setMessage(""); setStatus(null); }
  };

  const onDrag = (e) => {
    e.preventDefault(); e.stopPropagation();
    if (["dragenter","dragover"].includes(e.type)) setDragActive(true);
    if (e.type === "dragleave") setDragActive(false);
  };

  const onDrop = (e) => {
    e.preventDefault(); e.stopPropagation(); setDragActive(false);
    const f = e.dataTransfer.files?.[0];
    if (f) { setFile(f); setMessage(""); setStatus(null); }
  };

  const doUpload = async (evt) => {
    if (evt) evt.preventDefault();
    if (!file) { setMessage("Pick a file first."); return; }

    setUploading(true); setProgress(0); setStatus(null); setMessage("");
    try {
      const fd = new FormData(); fd.append("resume", file);
      const res = await api.post("/resumes/upload", fd, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (e) => { if (e.total) setProgress(Math.round((e.loaded / e.total)*100)); }
      });

      if (res?.data?.success) {
        setStatus("success"); setMessage("Uploaded successfully");
        onUploaded && onUploaded(res.data);
      } else {
        setStatus("error"); setMessage("Upload failed");
      }
    } catch (err) {
      console.error(err); setStatus("error"); setMessage("Upload error");
    } finally {
      setUploading(false);
      setTimeout(()=>setProgress(0), 400);
    }
  };

  const meta = file ? fileMeta(file.name, file.type) : null;

  return (
    <form onSubmit={doUpload} className="space-y-4">
      <input ref={inputRef} type="file" accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.svg" onChange={onChange} className="hidden" />

      <div
        onDragEnter={onDrag} onDragOver={onDrag} onDragLeave={onDrag} onDrop={onDrop}
        className={`rounded-lg p-5 border-2 transition-all duration-200 ${dragActive ? "border-primary bg-gradient-to-r from-primary/10 to-accent/8 gradient-anim" : "border-dashed border-slate-200 bg-white"}`}>
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 flex items-center justify-center rounded-full bg-white shadow-md">
            <div className="p-3 rounded-full bg-gradient-to-br from-primary to-accent text-white shadow">
              <FaCloudUploadAlt size={18}/>
            </div>
          </div>

          <div className="flex-1">
            <div className="flex justify-between items-start">
              <div>
                <div className="font-semibold text-slate-800">Drag & drop a resume</div>
                <div className="text-xs text-slate-500 mt-1">PDF, DOCX, TXT, images — max file size set by backend</div>
              </div>

              <div className="flex items-center gap-2">
                <button onClick={openPicker} className="px-3 py-2 rounded bg-gradient-to-r from-accent to-primary text-white text-sm shadow-sm">Choose file</button>
                <button onClick={reset} type="button" className="px-2 py-1 border rounded text-sm">Reset</button>
              </div>
            </div>

            <div className="mt-4">
              {file ? (
                <div className="flex items-center gap-4 p-3 bg-slate-50 rounded-lg">
                  {/* colorful chip */}
                  <div className={`p-2 rounded-md text-white bg-gradient-to-br ${meta.color} file-chip`}>
                    {meta.icon}
                  </div>

                  <div className="flex-1">
                    <div className="font-medium text-slate-800">{file.name}</div>
                    <div className="text-xs text-slate-500">{meta.label} • {humanFileSize(file.size)}</div>

                    <div className="mt-3 flex items-center gap-3">
                      <button onClick={doUpload} type="button" disabled={uploading} className="px-3 py-1 bg-primary text-white rounded text-sm">
                        {uploading ? "Uploading…" : "Upload"}
                      </button>

                      {status === "success" && <div className="text-emerald-600 flex items-center gap-2 text-sm"><FaCheck/> Uploaded</div>}
                      {status === "error" && <div className="text-rose-600 text-sm">Error</div>}
                    </div>

                    {uploading && (
                      <div className="mt-3 bg-slate-100 rounded overflow-hidden h-3">
                        <div style={{ width: `${progress}%` }} className="h-3 bg-gradient-to-r from-accent to-primary glow-progress transition-all"></div>
                      </div>
                    )}
                  </div>

                  <button onClick={() => { setFile(null); if (inputRef.current) inputRef.current.value = null; }} className="text-slate-400 p-2 rounded hover:bg-slate-100">
                    <FaTimes />
                  </button>
                </div>
              ) : (
                <div className="text-sm text-slate-500">No file selected</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* message */}
      {message && <div className={`text-sm ${status === "error" ? "text-rose-600" : "text-slate-600"}`}>{message}</div>}

      <div className="text-xs text-slate-500">Supported: PDF, DOCX, TXT, Images</div>
    </form>
  );
}
