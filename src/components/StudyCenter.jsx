import { useMemo, useRef, useState } from "react";
import { dueEntries, makeQuiz, scheduleReview } from "../services/study.js";
import { JapaneseText } from "./WordLookup.jsx";
import { uid } from "../services/storage.js";
export function StudyCenter({ entries, records, onSave, initialMode = "flashcards" }) {
  const [mode, setMode] = useState(initialMode), [filter, setFilter] = useState("all"), [savedOnly, setSavedOnly] = useState(false), [direction, setDirection] = useState("jp-si"), [queue, setQueue] = useState(null), [index, setIndex] = useState(0), [flipped, setFlipped] = useState(false), [selected, setSelected] = useState(null), [answers, setAnswers] = useState([]), [busy, setBusy] = useState(false), [error, setError] = useState(""), [done, setDone] = useState(false), [sessionSaved, setSessionSaved] = useState(false);
  const locked = useRef(false);
  const pool = useMemo(() => entries.filter((e) => (filter === "all" || e.type === filter) && (!savedOnly || e.saved)), [entries, filter, savedOnly]);
  const due = dueEntries(pool, records);
  function reset(next2 = mode) {
    if (locked.current) return;
    setMode(next2);
    setQueue(null);
    setIndex(0);
    setFlipped(false);
    setSelected(null);
    setAnswers([]);
    setDone(false);
    setError("");
    setSessionSaved(false);
  }
  function start(all = false) {
    setError("");
    const cards = mode === "flashcards" ? (all ? pool : due).slice(0, 20) : makeQuiz(pool, 10, direction);
    if (!cards.length) {
      setError(mode === "quiz" ? "Quiz එකකට වෙනස් තේරුම් සහිත entries 4ක් අවශ්‍යයි." : "Review කිරීමට වචන නැහැ. Filter වෙනස් කරන්න.");
      return;
    }
    setQueue(cards);
    setIndex(0);
    setDone(false);
    setFlipped(false);
    setAnswers([]);
    setSelected(null);
  }
  async function grade(value) {
    if (locked.current || !flipped) return;
    locked.current = true;
    setBusy(true);
    try {
      const entry = queue[index], prev = records.find((r) => r.id === "review:" + entry.id);
      await onSave(scheduleReview(entry.id, prev, value));
      if (index + 1 === queue.length) setDone(true);
      else {
        setIndex(index + 1);
        setFlipped(false);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }
  async function next() {
    if (selected === null || locked.current) return;
    locked.current = true;
    setBusy(true);
    const q = queue[index], updated = [...answers, { entryId: q.entry.id, jp: q.entry.jp, meaning: q.entry.meaning, correct: selected === q.entry.id }];
    try {
      if (index + 1 === queue.length) {
        await onSave({ id: "session:" + uid(), kind: "quiz", created: Date.now(), total: queue.length, correct: updated.filter((a) => a.correct).length, mistakes: updated.filter((a) => !a.correct).map((a) => a.entryId) });
        setSessionSaved(true);
        setDone(true);
      } else {
        setIndex(index + 1);
        setSelected(null);
      }
      setAnswers(updated);
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }
  const current = queue?.[index];
  return <section className="study-center"><div className="study-tabs"><button className={mode === "flashcards" ? "active" : ""} aria-pressed={mode === "flashcards"} onClick={() => reset("flashcards")}>Flashcards</button><button className={mode === "quiz" ? "active" : ""} aria-pressed={mode === "quiz"} onClick={() => reset("quiz")}>Practice quiz</button></div>{error && <p className="error-banner" role="alert">{error}</p>}
 {!queue ? <><div className="study-intro"><span className="eyebrow">A LITTLE PRACTICE EVERY DAY</span><h2>{mode === "flashcards" ? "Make your words stick." : "Put your knowledge to work."}</h2><p>{mode === "flashcards" ? "වචනය බලන්න, තේරුම මතක් කරන්න, පසුව පිළිතුර බලන්න. ඔබේ අමාරු වචන ඉක්මනින් නැවත පෙන්වයි." : "ඔබේ dictionary එකේ තේරුම් භාවිතයෙන් ප්‍රශ්න 10ක් දක්වා පුහුණු වන්න. මේවා නිල JLPT ප්‍රශ්න නොවේ."}</p></div><div className="study-options"><label>Collection<select aria-label="Study collection" value={filter} onChange={(e) => setFilter(e.target.value)}><option value="all">All entries</option><option value="word">Vocabulary</option><option value="grammar">Grammar</option></select></label><label className="study-checkbox"><input type="checkbox" checked={savedOnly} onChange={(e) => setSavedOnly(e.target.checked)} /> Saved entries only</label>{mode === "quiz" && <label>Question direction<select value={direction} onChange={(e) => setDirection(e.target.value)}><option value="jp-si">Japanese → Sinhala</option><option value="si-jp">Sinhala → Japanese</option></select></label>}</div><div className="study-metrics"><div><strong>{pool.length}</strong><span>Entries to practise</span></div><div><strong>{due.length}</strong><span>Due for review</span></div><div><strong>{records.filter((r) => r.kind === "quiz").length}</strong><span>Quizzes completed</span></div></div><div className="hero-actions"><button className="primary" onClick={() => start(false)}>{mode === "flashcards" ? "Start due reviews" : "Start quiz"}</button>{mode === "flashcards" && <button className="secondary" onClick={() => start(true)}>Practise all entries</button>}</div><p className="notice">Reviews සහ scores මේ browser එකේ සුරැකේ. Backup එකටත් ඇතුළත් වේ.</p></> : done ? <div className="study-complete"><span className="study-complete-icon">✓</span><h2>{mode === "flashcards" ? "Review complete!" : "Quiz complete!"}</h2><p>{mode === "flashcards" ? `${queue.length} cards reviewed. නැවත බලන දිනය ඔබේ පිළිතුරු අනුව සුරැකිණි.` : `${answers.filter((a) => a.correct).length} / ${queue.length} correct`}</p>{mode === "quiz" && <><p className="notice">{sessionSaved ? "Score saved. වැරදුණු වචන නැවත බලන්න." : ""}</p><div className="quiz-review">{answers.filter((a) => !a.correct).map((a, i) => <div key={i}><b lang="ja">{a.jp}</b><span>{a.meaning}</span></div>)}</div></>}<button className="primary" onClick={() => reset()}>Back to practice</button></div> : <><div className="study-session-header"><span>{index + 1} / {queue.length}</span><button onClick={() => reset()}>End session</button></div><progress value={index} max={queue.length} aria-label="Session progress" />{mode === "flashcards" ? <><div className={"flashcard " + (flipped ? "is-revealed" : "")}><span className="tag">{current.type === "grammar" ? "Grammar" : "Vocabulary"}</span><div className="flashcard-word" lang="ja">{current.jp}</div>{flipped ? <div className="flashcard-answer"><div className="reading">{current.reading}</div><h3>{current.meaning}</h3><p>{current.explain}</p>{current.example && <div className="example"><span lang="ja"><JapaneseText text={current.example} /></span><small>{current.translation}</small></div>}</div> : <p>සිංහල තේරුම මතක් කරන්න.</p>}</div>{!flipped ? <button className="primary reveal-button" onClick={() => setFlipped(true)}>Show answer</button> : <div className="review-grades">{[["Again", "5 min"], ["Hard", "Sooner"], ["Good", "Later"], ["Easy", "Much later"]].map(([label, help], value) => <button key={label} disabled={busy} onClick={() => grade(value)}><b>{label}</b><small>{help}</small></button>)}</div>}</> : <><div className="quiz-question"><span className="eyebrow">CHOOSE THE MATCHING {direction === "jp-si" ? "MEANING" : "JAPANESE WORD"}</span><h2>{current.prompt}</h2></div><div className="quiz-choices">{current.choices.map((c, i) => <button key={c.id} disabled={selected !== null} className={selected !== null ? c.id === current.entry.id ? "correct" : c.id === selected ? "incorrect" : "" : ""} onClick={() => setSelected(c.id)}><span>{i + 1}</span>{c.text}</button>)}</div>{selected !== null && <div className="quiz-explanation"><strong>{selected === current.entry.id ? "Correct ✓" : "Let’s learn this one."}</strong><p><b>{current.entry.jp}</b> · {current.entry.reading}</p><p>{current.entry.meaning}</p><p>{current.entry.explain}</p><button className="primary" disabled={busy} onClick={next}>{busy ? "Saving…" : index + 1 === queue.length ? "See results" : "Next question"}</button></div>}</>}</>}
 </section>;
}
