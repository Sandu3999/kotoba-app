import { normalize } from "./japanese.js";
import { filterBookNumber } from "./study-books.js";
export const KANJI_COLORS = ["#24755a", "#bc6d2f", "#4e67b1", "#b04963", "#7a55a4"];
export const noteId = (kanji) => "kanji-note:" + kanji;
export function strokeColor(card, index) {
  const p = card.parts.findIndex((part) => part.strokes.includes(index));
  return KANJI_COLORS[Math.max(0, p) % KANJI_COLORS.length];
}
export function findKanji(cards, query = "", filter = "all", records = [], now = Date.now()) {
  const kana = (s) => normalize(s).replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96));
  const key = kana(query).trim();
  const number = filterBookNumber(filter);
  const reviews = new Map(records.filter((r) => r.kind === "review").map((r) => [r.entryId, r]));
  return cards.filter((c) => !key || kana([c.kanji, c.meaning, ...c.on, ...c.kun, ...c.english, c.word, c.reading, c.vocabularySearch].join(" ")).includes(key)).filter((c) => number ? Number.isInteger(c.bookPositions?.[number] ?? (number === 2 ? c.pdfOrder : undefined)) : filter === "book" ? !!c.bookPage : filter === "extras" ? !!c.referenceExtra : filter === "n2" ? !c.supplement && !c.referenceExtra && !c.pdfNew && !c.collectionNew : filter === "illustrated" ? c.tile !== void 0 : filter === "due" ? !reviews.has(c.id) || reviews.get(c.id).due <= now : filter === "reviewed" ? reviews.has(c.id) : true);
}
export function mnemonicFor(card) {
  return card.story || `පාටින් පෙන්වන ${card.parts.map((p) => p.label === "other" ? "ඉතිරි රේඛා" : p.label).join(" + ")} කොටස් බලන්න. “${card.meaning}” අර්ථයට ගැළපෙන රූපයක් හිතේ සාදා, රූපය වසා මතකයෙන් ලියන්න. ඔබටම ගැළපෙන කතාව පහළින් සුරකින්න.`;
}
export function writingPoint(rect, x, y) {
  return { x: Math.max(0, Math.min(109, (x - rect.left) / rect.width * 109)), y: Math.max(0, Math.min(109, (y - rect.top) / rect.height * 109)) };
}
export function hiraganaToKatakana(text) {
  return text.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 96));
}
