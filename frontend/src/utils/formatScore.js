export default function formatScore(score) {
  if (score == null || isNaN(score)) return "0%";
  const pct = Math.round(score * 100);
  return `${pct}%`;
}
