import { foldReading, vocabularyKey } from "./japanese.js";
export { foldReading, vocabularyKey } from "./japanese.js";
export function buildVocabularyIndex(words) {
  const map = /* @__PURE__ */ new Map();
  for (const word of words) {
    for (const kanji of new Set([...word.jp].filter((k) => /\p{Unified_Ideograph}/u.test(k)))) {
      if (!map.has(kanji)) map.set(kanji, []);
      map.get(kanji).push(word);
    }
  }
  return map;
}
export function relatedVocabulary(kanji, index, entries = []) {
  const words = new Map((index.get(kanji) || []).map((w) => [vocabularyKey(w), { ...w, bundled: true }]));
  for (const w of entries) {
    if (w.type === "word" && w.jp.includes(kanji)) words.set(vocabularyKey(w), { ...w, saved: true });
  }
  return [...words.values()];
}
export function filterVocabulary(words, query) {
  const key = foldReading(query).trim();
  return words.filter((w) => !key || foldReading([w.jp, w.reading, w.meaning].join(" ")).includes(key));
}
export function mergeStudyVocabulary(base, extra, sourceFlag = "bookPage") {
  const words = new Map(base.map((w) => [vocabularyKey(w), { ...w }]));
  for (const w of extra) {
    const key = vocabularyKey(w);
    words.set(key, { ...words.get(key) || w, [sourceFlag]: true });
  }
  return [...words.values()];
}
