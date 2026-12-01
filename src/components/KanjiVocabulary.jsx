import { useMemo, useState } from "react";
import { filterVocabulary, relatedVocabulary, vocabularyKey } from "../services/vocabulary.js";
export function KanjiVocabulary({ card, index, entries, onAdd }) {
  const [query, setQuery] = useState(""), [limit, setLimit] = useState(8), [busy, setBusy] = useState(""), [error, setError] = useState("");
  const words = useMemo(() => relatedVocabulary(card.kanji, index, entries), [card.kanji, index, entries]);
  const visible = useMemo(() => filterVocabulary(words, query), [words, query]);
  async function add(word) {
    if (busy) return;
    setBusy(vocabularyKey(word));
    setError("");
    try {
      await onAdd({ jp: word.jp, reading: word.reading, meaning: word.meaning });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy("");
    }
  }
  return <section className="kanji-vocabulary"><div className="kanji-vocabulary-heading"><div><span className="kanji-section-label">WORDS WITH {card.kanji} · අදාළ වචන</span><h3>Learn the kanji in real words.</h3></div><span className="kanji-word-count">{words.length} words</span></div><p className="notice">මෙම kanji එක ඇතුළත් study වචන සහ ඔබේ dictionary වචන. මේවා සියලුම ජපන් වචන හෝ N2 වචන පමණක් නොවේ. අර්ථය වාක්‍යයේ context අනුව වෙනස් විය හැක.</p><label className="kanji-vocabulary-search">Find a word<input aria-label="Search related words" placeholder="වචනය, ひらがな, සිංහල…" value={query} onChange={(e) => {
    setQuery(e.target.value);
    setLimit(8);
  }} /></label>{error && <p role="alert" className="error-banner">{error}</p>}<div className="kanji-vocabulary-list">{visible.slice(0, limit).map((w) => <article className="kanji-vocabulary-row" key={vocabularyKey(w)}><div className="kanji-vocabulary-word"><b lang="ja">{w.jp}</b><span lang="ja" className="kanji-word-reading">{w.reading || "Reading එකතු කර නැහැ"}</span></div><div className="kanji-vocabulary-meaning"><p>{w.meaning}</p>{w.saved && <small>In your dictionary</small>}{w.bookPage&&<small>Uploaded page / related example</small>}</div><button type="button" disabled={!!busy || w.saved} aria-label={(w.saved ? "Added " : "Add ") + w.jp + " " + (w.reading || "")} onClick={() => add(w)}>{w.saved ? "Added" : busy === vocabularyKey(w) ? "Saving…" : "Add to dictionary"}</button></article>)}</div><p className="kanji-vocabulary-status" role="status">{visible.length ? `${Math.min(limit, visible.length)} / ${visible.length} words` : "ගැළපෙන වචන හමු නොවීය."}</p>{visible.length > limit && <button className="kanji-load-more" type="button" onClick={() => setLimit(limit + 12)}>Show more words</button>}<p className="notice">Add to dictionary කළ වචන, Study & practice හි flashcards සහ quizzes වලටත් ඇතුළත් වෙනවා.</p></section>;
}
