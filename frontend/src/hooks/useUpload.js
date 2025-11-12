import { useState } from "react";
import api from "../lib/api";

export default function useUpload() {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  async function uploadResume(file) {
    if (!file) return null;
    const fd = new FormData();
    fd.append("resume", file);
    setUploading(true);
    try {
      const res = await api.post("/resumes/upload", fd, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (e) => {
          if (e.total) setProgress(Math.round((e.loaded / e.total) * 100));
        },
      });
      return res.data;
    } catch (err) {
      console.error(err);
      throw err;
    } finally {
      setUploading(false);
      setProgress(0);
    }
  }

  return { uploadResume, uploading, progress };
}
