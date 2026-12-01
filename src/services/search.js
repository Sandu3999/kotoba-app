import { foldReading } from "./japanese.js";
export { normalize } from "./japanese.js";
import { sourcesForEntry, filterBookNumber } from "./study-books.js";
import { grammarSource } from "./grammar-n2.js";
export const searchKey = (value) => foldReading(value).replace(/[\s\u200B-\u200D\uFEFF]+/g, "");
export const matches = (value, query) =>
  searchKey(value).includes(searchKey(query));

// Keep original ranges while normalizing complete graphemes (e.g. ｶ + ﾞ and Sinhala marks).
function mappedSearch(text) {
  const segments = typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text)
    : Array.from(text.matchAll(/(?:[\uFF61-\uFF9D][\uFF9E\uFF9F]?|[^\p{Mark}]\p{Mark}*|\p{Mark}+)/gu), m => ({ segment: m[0], index: m.index }));
  let normalized = "";
  const map = [], ends = [];
  for (const { segment, index } of segments) {
    const key = searchKey(segment);
    normalized += key;
    for (let i = 0; i < key.length; i++) { map.push(index); ends.push(index + segment.length); }
  }
  return { normalized, map, ends };
}

export function filterEntries(
  entries,
  { view = "all", filter = "all", query = "", sort = "default" } = {},
) {
  const number = filterBookNumber(filter);
  const result = [];
  for (const x of entries) {
    if (view !== "all" && view !== x.type && !(view === "saved" && x.saved)) continue;
    const sources = sourcesForEntry(x);
    const source = number ? sources.find(r => r.book === number) : undefined;
    if (number ? !source : !(filter === "all" || filter === x.type || (filter === "custom" && x.custom))) continue;
    const grammar = grammarSource(x);
    if (query && !matches([x.jp,x.reading,x.meaning,x.explain,x.example,x.exampleReading,x.translation,
      grammar?.jp, grammar?.reading, grammar?.romaji,
      ...sources.filter(r => !number || r.book === number).map(r => r.searchText)].join(" "), query)) continue;
    result.push({entry:x, order: source?.index ?? grammar?.number ?? Infinity});
  }
  const pdfOrder = number || (view === "grammar" && sort === "default");
  result.sort((a, b) => {
    if (sort === "az") return a.entry.jp.localeCompare(b.entry.jp, "ja");
    if (pdfOrder && a.order !== b.order) return a.order - b.order;
    return (b.entry.created || 0) - (a.entry.created || 0);
  });
  return result.map(item => item.entry);
}
export function searchDocuments(docs, query = "") {
  const results = [];
  for (const doc of docs) {
    if (!query.trim()) {
      results.push({ doc, section: null });
      continue;
    }
    const hits = (doc.sections || []).filter((s) => matches(s.text, query));
    if (hits.length) for (const section of hits) results.push({ doc, section });
    else if (
      matches(
        [doc.name, doc.meaning, doc.explain, doc.manualText].join(" "),
        query,
      )
    )
      results.push({ doc, section: null });
  }
  return results;
}
export function excerpt(text = "", query = "") {
  const key = searchKey(query);
  const { normalized, map, ends } = mappedSearch(text);
  const found = key ? normalized.indexOf(key) : 0;
  const at = found >= 0 ? map[found] || 0 : 0,
    start = Math.max(0, at - 70);
  return (
    (start ? "…" : "") +
    text.slice(start, start + 260) +
    (text.length > start + 260 ? "…" : "")
  );
}
export function highlightParts(text = "", query = "") {
  if (!query.trim()) return [{ text, match: false }];
  const key = searchKey(query);
  if (!key) return [{ text, match: false }];
  const { normalized, map, ends } = mappedSearch(text);
  const parts = [];
  let cursor = 0,
    from = 0,
    at;
  while ((at = normalized.indexOf(key, from)) !== -1) {
    const start = map[at],
      end = ends[at + key.length - 1];
    if (start >= cursor) {
      if (start > cursor)
        parts.push({ text: text.slice(cursor, start), match: false });
      parts.push({ text: text.slice(start, end), match: true });
      cursor = end;
    }
    from = at + key.length;
  }
  if (cursor < text.length)
    parts.push({ text: text.slice(cursor), match: false });
  return parts;
}

/** Return the matching source sentences rather than a full document page. */
export function extractQuotes(text = "", query = "") {
  if (!query.trim()) return [excerpt(text)].filter(Boolean);
  const key = searchKey(query);
  if (!key) return [];
  const { normalized, map, ends } = mappedSearch(text);
  const ranges = [];
  let from = 0,
    at;
  while ((at = normalized.indexOf(key, from)) >= 0) {
    const matchStart = map[at],
      matchEnd = ends[at + key.length - 1];
    let start = matchStart,
      end = matchEnd;
    while (
      start > 0 &&
      !/[。！？.!?\n]/.test(text[start - 1]) &&
      matchStart - start < 400
    )
      start--;
    while (
      end < text.length &&
      !/[。！？.!?\n]/.test(text[end]) &&
      end - matchEnd < 400
    )
      end++;
    if (end < text.length && /[。！？.!?]/.test(text[end])) end++;
    const last = ranges.at(-1);
    if (last && start <= last.end) last.end = Math.max(last.end, end);
    else ranges.push({ start, end });
    from = at + key.length;
  }
  return ranges
    .map(({ start, end }) => text.slice(start, end).trim())
    .filter(Boolean);
}
