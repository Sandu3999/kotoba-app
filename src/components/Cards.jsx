import { JapaneseText } from "./WordLookup.jsx";
import { excerpt } from "../services/search.js";
import requestedWords from "../data/requested-study-words.json" with { type: "json" };
import { vocabularyKey } from "../services/japanese.js";
import { bookPageUrl, bookPositions, sourcesForEntry } from "../services/study-books.js";
import { grammarPdfUrl, grammarSource } from "../services/grammar-n2.js";
const requestedWordKeys = new Set(requestedWords.map(vocabularyKey));
export function Highlight({ text = "" }) {
  return <>{text}</>;
}
export function EntryCard({ entry: x, bookNumber, onStudyKanji, onSave, onEdit, onDelete }) {
  const sources = sourcesForEntry(x);
  const grammar = grammarSource(x);
  const relevant = bookNumber ? sources.filter(r => r.book === bookNumber) : sources;
  const readingRow = sources.find(r => r.example.jp === x.example);
  const phrases = relevant.flatMap(row => row.phrases || []);
  const alternate = relevant.filter(row => row.example.jp !== x.example || row.meaning !== x.meaning);
  const requested = x.type === "word" && requestedWordKeys.has(vocabularyKey(x));
  const glyphs = [...new Set(x.jp.match(/\p{Unified_Ideograph}/gu) || [])].filter(k => requested || bookPositions.has(k));
  const locations = [...new Map(sources.map(row => [row.book + "/" + row.page, row])).values()];
  return (
    <article className="card">
      <div className="cardtop">
        <span className={"tag " + x.type}>
          {requested || x.custom ? "Personal" : "N2"} · {x.type === "word" ? "Vocabulary" : "Grammar"}
        </span>
        <button
          className={"star " + (x.saved ? "saved" : "")}
          aria-label={(x.saved ? "Unsave " : "Save ") + x.jp}
          aria-pressed={!!x.saved}
          onClick={() => onSave({ ...x, saved: !x.saved })}
        >
          {x.saved ? "★" : "☆"}
        </button>
      </div>
      <div className="reading">
        <span lang="ja">{x.reading || "日本語"}</span>
        {grammar && <>{" · "}<span lang="ja-Latn">{grammar.romaji}</span></>}
      </div>
      <div className="jp" lang="ja">
        {x.jp}
      </div>
      <div className="meaning">{x.meaning}</div>
      <div className="explain">{x.explain}</div>
      {glyphs.length > 0 && onStudyKanji && <div className="word-glyphs">
        <span>කන්ජි බලන්න</span>{glyphs.map(k => <button type="button" key={k} lang="ja" aria-label={"Study kanji " + k} onClick={() => onStudyKanji(k)}>{k}</button>)}
      </div>}
      {x.example && (
        <div className="example">
          <span lang="ja"><JapaneseText text={x.example}/></span>
          {readingRow ? <small lang="ja">{readingRow.example.reading}</small> : x.exampleReading && <small lang="ja">{x.exampleReading}</small>}
          <small>{x.translation}</small>
        </div>
      )}
      {phrases.length > 0 && <details className="word2-phrases"><summary>PDF එකේ යෙදුම් ({phrases.length})</summary>
        <ul>{phrases.map((w,i) => <li key={i}><b lang="ja">{w.jp}</b> <small lang="ja">{w.reading}</small><br/>{w.meaning}</li>)}</ul>
      </details>}
      {alternate.length > 0 && <details className="word2-phrases"><summary>PDF එකට අදාළ තවත් උදාහරණ ({alternate.length})</summary>
        {alternate.map(row => <div className="example" key={row.book + "-" + row.index}>
          <b>Word List {row.book} · පි. {row.page}</b><small>{row.meaning}</small>
          <span lang="ja">{row.example.jp}</span><small lang="ja">{row.example.reading}</small><small>{row.example.translation}</small>
        </div>)}
      </details>}
      <div className="cardfoot">
        {grammar ? (
          <span className="study-page-links">
            <a href={grammarPdfUrl(grammar.page)} target="_blank" rel="noreferrer">
              Grammar N2 · p. {grammar.page} · #{grammar.number}
            </a>
          </span>
        ) : locations.length ? <span className="study-page-links">{locations.map(row => <a key={row.book + "/" + row.page} href={bookPageUrl(row.book,row.page)} target="_blank" rel="noreferrer">Word List {row.book} · p. {row.page}</a>)}</span> : <span>{x.custom ? "MY ENTRY" : x.requested ? "ඔබ තෝරාගත් වචනය" : "STARTER COLLECTION"}</span>}
        <div>
          <button onClick={() => onEdit(x)}>Edit ↗</button>
          {x.custom && <button onClick={() => onDelete(x)}> · Delete</button>}
        </div>
      </div>
    </article>
  );
}
export function DocumentCard({
  result: { doc: d, section: s },
  query,
  onDetails,
  onPdfWords,
  onDelete,
}) {
  const text =
    s?.text || d.manualText || d.sections?.find((s) => s.text)?.text || "";
  return (
    <article className="card filecard">
      <div className="cardtop">
        <span className="tag">
          {d.format || d.name.split(".").pop()} · {s?.label || "DOCUMENT"}
        </span>
        <span className="doc-state">
          {d.status === "ready" ? "● Searchable" : "○ Add text"}
        </span>
      </div>
      <h3>
        <Highlight text={d.name} query={query} />
      </h3>
      {d.meaning && (
        <div className="meaning">
          <Highlight text={d.meaning} query={query} />
        </div>
      )}
      <div className="explain doc-snippet">
        {text ? (
          <Highlight text={excerpt(text, query)} query={query} />
        ) : (
          "Text හමු නොවීය. Details තුළින් search text එකතු කරන්න."
        )}
      </div>
      <p>
        {(d.size / 1024).toFixed(1)} KB · {d.sections?.length || 0} sections
      </p>
      <div className="cardfoot">
        {d.bookNumber && !query.trim() ? <a href={bookPageUrl(d.bookNumber)} target="_blank" rel="noreferrer">මුල් PDF එක ↗</a> : <button className="quote-open" onClick={() => onDetails(d, s)}>
          {query.trim() ? "Read excerpt ↗" : "View details ↗"}
        </button>}
        {d.bookNumber ? <button onClick={() => onPdfWords(d.bookNumber)}>වචන බලන්න</button> : <button onClick={() => onDelete(d)}>Delete</button>}
      </div>
    </article>
  );
}
