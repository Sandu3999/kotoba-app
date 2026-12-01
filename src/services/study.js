export const DAY = 864e5;
export const reviewId = (id) => "review:" + id;
export function dueEntries(entries, records, now = Date.now()) {
  const map = new Map(records.filter((r) => r.kind === "review").map((r) => [r.entryId, r]));
  return entries.filter((e) => !map.has(e.id) || map.get(e.id).due <= now).sort((a, b) => (map.get(a.id)?.due || 0) - (map.get(b.id)?.due || 0));
}
export function scheduleReview(entryId, previous, grade, now = Date.now()) {
  if (![0, 1, 2, 3].includes(grade)) throw new Error("Invalid review grade");
  const old = Math.max(0, Number(previous?.interval) || 0);
  const interval = grade === 0 ? 0 : grade === 1 ? Math.max(1, Math.round(old * 1.2)) : grade === 2 ? old ? Math.max(old + 1, Math.round(old * 2)) : 3 : old ? Math.max(old + 2, Math.round(old * 3)) : 7;
  return { id: reviewId(entryId), kind: "review", entryId, interval, due: now + (grade === 0 ? 3e5 : interval * DAY), reps: (previous?.reps || 0) + 1, lapses: (previous?.lapses || 0) + (grade === 0 ? 1 : 0), lastReviewed: now, grade };
}
export function shuffle(items, random = Math.random) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
export function makeQuiz(entries, count = 10, direction = "jp-si", random = Math.random) {
  const answerKey = direction === "jp-si" ? "meaning" : "jp";
  const pool = entries.filter((e) => e.jp?.trim() && e.meaning?.trim());
  const unique = [...new Map(pool.map((e) => [e[answerKey].trim(), e])).values()];
  if (unique.length < 4) return [];
  return shuffle(pool, random).slice(0, Math.max(1, count)).map((entry) => ({ entry, prompt: direction === "jp-si" ? entry.jp : entry.meaning, choices: shuffle([entry, ...shuffle(unique.filter((e) => e[answerKey].trim() !== entry[answerKey].trim()), random).slice(0, 3)], random).map((e) => ({ id: e.id, text: e[answerKey] })) }));
}
