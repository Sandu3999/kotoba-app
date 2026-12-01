import part2 from "../data/word-list-2.json" with { type: "json" };
import newBooks from "../data/study-word-lists.json" with { type: "json" };
import { vocabularyKey } from "./japanese.js";

const catalog = [...newBooks, { number: 2, bytes: 333555, firstPage: 9, rows: part2.rows }].sort((a,b) => a.number - b.number);
const byKey = new Map();
const byGlyph = new Map();
export const bookPositions = new Map();
export const studyBooks = catalog.map(({ number, bytes, firstPage, rows: raw }) => {
  const positions = new Map(), terms = [], pages = new Map();
  const rows = raw.map((rawRow, index) => {
    const row = { ...rawRow, index: index + 1, book: number };
    const key = vocabularyKey(row);
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push(row);
    const entries = [{ jp: row.jp, reading: row.reading, meaning: row.meaning }, ...(row.phrases || [])];
    const text = [row.sourceForm, ...entries.flatMap(w => [w.jp,w.reading,w.meaning])].filter(Boolean).join(" · ");
    const jpExample = row.example || {};
    row.searchText = [text, row.note, jpExample.jp, jpExample.reading, jpExample.translation].filter(Boolean).join(" ");
    if (!pages.has(row.page)) pages.set(row.page, []);
    pages.get(row.page).push(text);
    entries.forEach((word, i) => {
      const term = { ...word, book: number, page: row.page, index: row.index };
      terms.push(term);
      const printed = i === 0 ? [word.jp, row.sourceForm || ""].join("") : word.jp;
      for (const glyph of new Set(printed.normalize("NFKC").match(/\p{Unified_Ideograph}/gu) || [])) {
        if (!positions.has(glyph)) {
          if (!bookPositions.has(glyph)) bookPositions.set(glyph, {});
          bookPositions.get(glyph)[number] = positions.size;
          positions.set(glyph, positions.size);
        }
        if (!byGlyph.has(glyph)) byGlyph.set(glyph, []);
        if (!word.jp.includes(glyph) && entries.some(other => other.jp.includes(glyph))) continue;
        byGlyph.get(glyph).push(term);
      }
    });
    return row;
  });
  const document = {
    id: "builtin:word-list-" + number, name: "N2 Word List (Part " + number + ") · Word " + number + ".pdf",
    bookNumber: number, format: "PDF", status: "ready", size: bytes, created: 0,
    sections: [...pages].map(([page,lines]) => ({ page, label: "පි. " + page, text: lines.join("\n") }))
  };
  return { number, firstPage, rows, positions, terms, document, pageCount: pages.size };
});
export const bookByNumber = new Map(studyBooks.map(b => [b.number, b]));
export const studyDocuments = studyBooks.map(b => b.document);
export const printedTerms = studyBooks.flatMap(b => b.terms);
export const termsForGlyph = glyph => byGlyph.get(glyph) || [];
export const filterBookNumber = filter => /^word[1-6]$/.test(filter) ? Number(filter.slice(4)) : 0;
export function bookPageUrl(number, page, base = import.meta.env?.BASE_URL || "./") {
  const book = bookByNumber.get(number);
  const physical = (page ?? book.firstPage) - book.firstPage + 1;
  return base + "materials/word-list-" + number + ".pdf#page=" + physical;
}
export function entryBookKey(entry) {
  const old = part2.rows[entry.word2Row - 1];
  return old ? vocabularyKey(old) : entry.studyWordKey || vocabularyKey(entry);
}
export function sourcesForEntry(entry) {
  return entry.type === "word" ? byKey.get(entryBookKey(entry)) || [] : [];
}
