// backend/src/utils/parser.js
// Robust pdf-parse import to support both CJS and ESM export shapes
const mammoth = require('mammoth');

async function extractTextFromPDF(buffer) {
  // require here to handle different export shapes across pdf-parse versions
  const pdfParseMod = require('pdf-parse');

  // pdfParseMod might be the function itself or an object with .default
  const pdfParseFn = (typeof pdfParseMod === 'function')
    ? pdfParseMod
    : (pdfParseMod && typeof pdfParseMod.default === 'function')
      ? pdfParseMod.default
      : null;

  if (!pdfParseFn) {
    throw new Error('pdf-parse module could not be loaded as a function');
  }

  const data = await pdfParseFn(buffer);
  return (data && data.text) ? data.text : '';
}

async function extractTextFromDocx(buffer) {
  const result = await mammoth.extractRawText({ buffer });
  return result.value;
}

function extractEmail(text) {
  if (!text) return null;
  const m = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,}/g);
  return m ? m[0] : null;
}

function extractPhone(text) {
  if (!text) return null;
  const m = text.match(/\+?\d[\d\s-]{6,}\d/g);
  return m ? m[0].trim() : null;
}

function extractYearsExperience(text) {
  if (!text) return 0;
  const m = text.match(/(\d{1,2})\s*\+?\s*years?/i);
  if (m) return parseInt(m[1], 10);
  return 0;
}

function extractSkills(text, skillDictionary) {
  if (!text) return [];
  const lower = text.toLowerCase();
  const found = new Set();
  for (const skill of skillDictionary) {
    if (!skill) continue;
    if (lower.includes(skill.toLowerCase())) found.add(skill.toLowerCase());
  }
  return Array.from(found);
}

module.exports = {
  extractTextFromPDF,
  extractTextFromDocx,
  extractEmail,
  extractPhone,
  extractYearsExperience,
  extractSkills
};
