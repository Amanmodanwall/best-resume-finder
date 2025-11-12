// backend/src/routes/search.js
const express = require('express');
const Resume = require('../models/Resume');
const router = express.Router();

router.get('/search', async (req, res) => {
  try {
    const q = req.query.q || '';
    const skills = req.query.skills ? req.query.skills.split(',').map(s => s.trim().toLowerCase()) : [];
    const minExp = parseInt(req.query.minExp || '0', 10);

    const dbResults = await Resume.find(q ? { $text: { $search: q } } : {}).limit(200).lean();

    // quick scoring
    const scored = dbResults.map(r => {
      let textScore = 0;
      if (q) {
        const queryWords = q.toLowerCase().split(/\s+/).filter(Boolean);
        let hits = 0;
        for (const w of queryWords) if ((r.content || '').toLowerCase().includes(w)) hits++;
        textScore = queryWords.length ? hits / queryWords.length : 0;
      }

      const skillHits = skills.length ? skills.filter(s => (r.skills || []).includes(s)).length : 0;
      const skillScore = skills.length ? skillHits / skills.length : 0;

      const expScore = minExp <= 0 ? 1 : Math.min(1, (r.yearsExperience || 0) / minExp);

      const score = (0.5 * textScore) + (0.35 * skillScore) + (0.15 * expScore);
      return { ...r, score };
    });

    scored.sort((a,b) => b.score - a.score);
    res.json({ results: scored.slice(0,50) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Search failed' });
  }
});

module.exports = router;
