// backend/src/routes/resumes.js
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
const { GridFSBucket, ObjectId } = require('mongodb');

const Resume = require('../models/Resume'); // adjust path if different
const router = express.Router();

let bucket;
mongoose.connection.once('open', () => {
  bucket = new GridFSBucket(mongoose.connection.db, { bucketName: 'resumes' });
  console.log('GridFSBucket initialized (resumes).');
});

// GET /api/resumes/:id/download
router.get('/:id/download', async (req, res) => {
  const id = req.params.id;
  console.log(`[download] request for id=${id}`);

  try {
    // Try to find a Resume document first
    let meta;
    try {
      meta = await Resume.findById(id).lean();
    } catch (err) {
      // not necessarily fatal: id might be a GridFS file id itself
      console.warn('[download] Resume.findById threw (may be fine):', err.message);
    }

    // Case A: meta found and has filePath -> server filesystem
    if (meta && meta.filePath) {
      const filePath = meta.filePath;
      const filename = meta.originalname || path.basename(filePath);
      console.log(`[download] sending file from filesystem: ${filePath}`);

      // ensure file exists
      if (!fs.existsSync(filePath)) {
        console.error('[download] filePath not found on disk:', filePath);
        return res.status(404).json({ error: 'File not found on server' });
      }

      // set headers then send
      res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(filename)}"`);
      res.setHeader('Content-Type', meta.mimetype || 'application/octet-stream');
      return res.sendFile(path.resolve(filePath), (err) => {
        if (err) {
          console.error('[download] sendFile error', err);
          if (!res.headersSent) res.status(500).json({ error: 'Download failed' });
        }
      });
    }

    // Case B: meta found and has fileId -> GridFS stream
    if (meta && meta.fileId) {
      if (!bucket) {
        console.error('[download] GridFS bucket not initialized.');
        return res.status(500).json({ error: 'Storage not ready' });
      }

      const fileId = typeof meta.fileId === 'string' ? new ObjectId(meta.fileId) : meta.fileId;
      console.log(`[download] streaming GridFS fileId=${fileId}`);
      // find file doc to get filename and contentType
      const fileDoc = await mongoose.connection.db.collection('resumes.files').findOne({ _id: fileId });
      if (!fileDoc) return res.status(404).json({ error: 'File not found in GridFS' });

      res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(fileDoc.filename || meta.originalname || 'resume')}"`);
      res.setHeader('Content-Type', fileDoc.contentType || 'application/octet-stream');

      const downloadStream = bucket.openDownloadStream(fileId);
      downloadStream.on('error', (err) => {
        console.error('[download] GridFS stream error', err);
        if (!res.headersSent) res.status(500).end();
      });
      return downloadStream.pipe(res);
    }

    // Case C: maybe the :id is directly a GridFS file id (no Resume doc)
    let maybeFileDoc = null;
    if (!meta) {
      try {
        const asObjectId = new ObjectId(id);
        maybeFileDoc = await mongoose.connection.db.collection('resumes.files').findOne({ _id: asObjectId });
        if (maybeFileDoc) {
          console.log(`[download] id appears to be GridFS file id: ${id}`);
          res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(maybeFileDoc.filename || 'resume')}"`);
          res.setHeader('Content-Type', maybeFileDoc.contentType || 'application/octet-stream');

          const downloadStream = bucket.openDownloadStream(asObjectId);
          downloadStream.on('error', (err) => {
            console.error('[download] GridFS stream error (direct id)', err);
            if (!res.headersSent) res.status(500).end();
          });
          return downloadStream.pipe(res);
        }
      } catch (e) {
        // not an ObjectId — ignore
      }
    }

    // Nothing matched -> 404
    console.warn('[download] no file meta or gridfs file found for id', id);
    return res.status(404).json({ error: 'Resume/file not found' });
  } catch (err) {
    console.error('[download] unexpected error', err);
    return res.status(500).json({ error: 'Download failed' });
  }
});

module.exports = router;
