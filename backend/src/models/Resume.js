// backend/src/models/resume.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const ResumeSchema = new Schema({
  // original uploaded filename
  originalname: { type: String, required: true },

  // MIME type (application/pdf, application/msword, etc.)
  mimetype: { type: String },

  // If you saved the file on server filesystem, store the path here
  // e.g. uploads/abc123.pdf or absolute path
  filePath: { type: String },

  // If you store file in GridFS, keep the object id (as ObjectId / String)
  fileId: { type: Schema.Types.ObjectId, ref: 'fs.files' },

  // Parsed plain text content (optional, useful for preview / search)
  content: { type: String },

  // extracted metadata (optional)
  email: { type: String },
  phone: { type: String },
  yearsExperience: { type: Number, default: 0 },

  // array of skill strings
  skills: [{ type: String }],

  // matching score (0..1) used for search ranking
  score: { type: Number, default: 0 },

  // any other metadata you want to track
  uploadedAt: { type: Date, default: Date.now },

  // original storage filename if you used multer (filename on disk)
  filename: { type: String }
});

// index for faster searches if you use 'content' search
ResumeSchema.index({ content: 'text', originalname: 'text', skills: 'text' });

module.exports = mongoose.model('Resume', ResumeSchema);
