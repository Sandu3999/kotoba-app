import { bookByNumber, entryBookKey, studyBooks } from "./study-books.js";
import { vocabularyKey } from "./japanese.js";
import requestedWords from "../data/requested-study-words.json" with { type: "json" };

// Part 2 was shipped first. Its stable IDs continue to work on a new phone and after restoring a backup.
const personal = { number: 0, rows: requestedWords.map((w,i) => ({...w,index:i+1})) };
const importOrder = [bookByNumber.get(2), ...studyBooks.filter(b => b.number !== 2), personal];
export function bookAdditions(existing, books = importOrder) {
  const words = new Map(), changed = new Map();
  const ids = new Set(existing.map(e => e.id));
  for (const e of existing) {
    if (e.type !== "word") continue;
    words.set(vocabularyKey(e), e);
    words.set(entryBookKey(e), e);
  }
  for (const book of books) {
    for (const row of book.rows) {
      const key = vocabularyKey(row);
      const prior = words.get(key);
      if (prior) {
        if (book.number === 2 && !prior.word2Row) {
          const linked = { ...prior, word2Row: row.index };
          changed.set(prior.id, linked);
          words.set(key, linked);
        }
        continue;
      }
      let id = (book.number ? "word" + book.number : "requested-word") + "-" + String(row.index).padStart(3,"0");
      while (ids.has(id)) id += "-pdf";
      ids.add(id);
      const entry = {
        id, type: "word", jp: row.jp, reading: row.reading, meaning: row.meaning,
        explain: row.note || "", example: row.example?.jp || "", translation: row.example?.translation || "",
        custom: false, saved: false, created: book.number ? 1000 - row.index : 1001,
        ...(!book.number ? { requested:true, exampleReading:row.example.reading } : {}),
        ...(book.number === 2 ? { word2Row: row.index } : { studyWordKey: key })
      };
      words.set(key, entry);
      changed.set(id, entry);
    }
  }
  return [...changed.values()];
}
