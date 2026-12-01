import { useMemo, useRef, useState } from "react";
import { relatedVocabulary } from "../services/vocabulary.js";
import { KanjiPoster } from "./KanjiPoster.jsx";
import { StudyBooks, StudyReferences } from "./StudyBooks.jsx";
import { bundledWords, cards, vocabularyIndex } from "../services/study-collection.js";
import { filterBookNumber, studyBooks } from "../services/study-books.js";
import shapeArt from "../data/kanji-shape-art.json";
import { KanjiVocabulary } from "./KanjiVocabulary.jsx";
import { findKanji, noteId } from "../services/kanji.js";
import { dueEntries, scheduleReview } from "../services/study.js";
import { KanjiDiagram, KanjiWriting } from "./KanjiWriting.jsx";
import { Modal } from "./Modal.jsx";
const asset = (file) => new URL("kanji/" + file, new URL(import.meta.env.BASE_URL, document.baseURI)).href;
const atlases = { original: asset("memory-atlas.png"), nature: asset("memory-nature.png"), landscape: asset("memory-landscape.png"), everyday: asset("memory-everyday.png"), objects: asset("memory-objects.png") };
for (let i = 1; i <= 20; i++) atlases["complete" + String(i).padStart(2, "0")] = asset("memory-complete-" + String(i).padStart(2, "0") + ".webp");
for (let i = 1; i <= 25; i++) atlases["shape" + String(i).padStart(2, "0")] = asset("shape-memory-" + String(i).padStart(2, "0") + ".webp");
for (let i = 1; i <= 13; i++) {
  const sheet = String(i).padStart(2, "0");
  atlases["pdfShape" + sheet] = asset("word2-shape-" + sheet + ".webp");
  atlases["pdfScene" + sheet] = asset("word2-scene-" + sheet + ".webp");
}
for (const card of cards) {
  if (!card.collectionNew || atlases[card.shapeAtlas]) continue;
  const sheet = card.shapeAtlas.slice(-2);
  atlases[card.shapeAtlas] = asset("collections-shape-" + sheet + ".webp");
  atlases[card.atlas] = asset("collections-scene-" + sheet + ".webp");
}
atlases.referenceFive = asset("memory-reference-five.webp");
function shapeFor(card) {
  if (!card.shapeAtlas) return shapeArt[card.kanji];
  return {
    atlas: card.shapeAtlas, tile: card.tile, grid: card.grid, story: card.story,
    steps: card.parts.map(part => ({ ...part, label: part.label === "other" ? "ඉතිරි රේඛා" : part.label }))
  };
}
function MemoryPicture({ card, custom, mode = "shape", guide = false }) {
  if (custom) return <img className="kanji-custom-picture" src={custom} alt={`${card.kanji} සඳහා ඔබේ මතක රූපය`} />;
  const art = mode === "shape" ? shapeFor(card) : card;
  if (!art || art.tile === undefined) return <KanjiDiagram card={card}/>;
  const grid = art.grid || 4;
  const step = grid > 1 ? 100 / (grid - 1) : 0;
  return <div className="kanji-shape-picture"><div className="kanji-memory-picture" role="img" aria-label={`${card.kanji}: ${card.meaning} — ${mode === "shape" ? "අකුරේ හැඩයට බැඳුණු AI මතක රූපය" : "AI memory illustration"}`} style={{ backgroundImage: `url(${atlases[art.atlas || "original"]})`, backgroundSize: `${grid * 100}% ${grid * 100}%`, backgroundPosition: `${art.tile % grid * step}% ${Math.floor(art.tile / grid) * step}%` }} />{guide && <div className="kanji-shape-overlay"><KanjiDiagram card={card} colored={false}/></div>}</div>;
}
export default function KanjiStudio({ records, onSave, entries = [], onAddVocabulary, onOpenPdfWords, previewGlyph = "", onClosePreview }) {
  const [query, setQuery] = useState(""), [filter, setFilter] = useState("all"), [limit, setLimit] = useState(24), [session, setSession] = useState(() => {
    const card = previewGlyph && cards.find(c => c.kanji === previewGlyph);
    return card ? [card] : null;
  }), [index, setIndex] = useState(0), [error, setError] = useState(""), [notice, setNotice] = useState(""), [busy, setBusy] = useState(false);
  const [sessionMode, setSessionMode] = useState("browse");
  const locked = useRef(false);
  const bookNumber = filterBookNumber(filter);
  const visible = useMemo(() => {
    if (previewGlyph) return [];
    return findKanji(cards, query, filter, records).sort((a, b) => bookNumber ? a.bookPositions[bookNumber] - b.bookPositions[bookNumber] : filter === "book" ? a.bookOrder - b.bookOrder : a.pictureOrder - b.pictureOrder);
  }, [query, filter, records, bookNumber, previewGlyph]);
  function closeSession() {
    if (onClosePreview) onClosePreview();
    else setSession(null);
  }
  function selectCollection(collection) {
    setFilter(collection);
    setQuery("");
    setLimit(24);
  }
  function open(card) {
    setSessionMode("browse");
    setSession(visible);
    setIndex(visible.findIndex(c => c.id === card.id));
    setError("");
    setNotice("");
  }
  function review() {
    const next = dueEntries(visible, records).slice(0, 10);
    if (!next.length) {
      setNotice("මේ collection එකේ reviews සියල්ල අවසන්. වෙනත් filter එකක් තෝරන්න.");
      return;
    }
    setSessionMode("review");
    setSession(next);
    setIndex(0);
    setError("");
    setNotice("");
  }
  async function rate(grade) {
    if (locked.current) return;
    locked.current = true;
    setBusy(true);
    setError("");
    try {
      const c = session[index], previous = records.find((r) => r.id === "review:" + c.id);
      await onSave(scheduleReview(c.id, previous, grade));
      if (index + 1 === session.length) {
        setNotice(sessionMode === "review" ? `${session.length} kanji reviewed. Review දිනය සුරැකිණි.` : "Review දිනය සුරැකිණි.");
        closeSession();
      } else setIndex(index + 1);
    } catch (e) {
      setError(e.message);
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }
  const card = session?.[index];
  const lesson = card && (
    <KanjiLesson
      key={card.id}
      card={card}
      record={records.find(r => r.id === noteId(card.kanji))}
      entries={entries}
      onAddVocabulary={onAddVocabulary}
      onSave={onSave}
      onClose={() => { if (!locked.current) closeSession(); }}
      onRate={rate}
      busy={busy}
      error={error}
      position={index + 1}
      total={session.length}
      recall={sessionMode === "review"}
      onPrevious={sessionMode === "browse" && index > 0 ? () => !locked.current && setIndex(index - 1) : null}
      onNext={sessionMode === "browse" && index + 1 < session.length ? () => !locked.current && setIndex(index + 1) : null}
    />
  );
  if (previewGlyph) {
    return lesson || (
      <Modal title={`Kanji ${previewGlyph}`} onClose={onClosePreview}>
        <p lang="si">මේ කන්ජි අකුරට study card එකක් තවම නැහැ.</p>
      </Modal>
    );
  }

  const due = dueEntries(cards, records), reviewed = records.filter((r) => r.kind === "review" && r.entryId?.startsWith("kanji:")).length;
  return <section className="kanji-studio"><div className="kanji-intro"><div><span className="eyebrow">SEE IT. BUILD IT. WRITE IT.</span><h2>A picture worth remembering.</h2><p>කන්ජි {cards.length}ටම රූපය, කියවීම, සිංහල මතක කතාව, උදාහරණය සහ අදාළ වචන එකම card එකක. රූපය බලන්න, පාට කොටස් සසඳන්න, ඉන්පසු මතකයෙන් ලියන්න.</p></div><div className="kanji-intro-glyph" aria-hidden="true">想</div></div><StudyBooks onStudy={n => selectCollection("word" + n)} onWords={onOpenPdfWords} current={bookNumber}/><div className="book-page-banner"><div><span className="kanji-section-label">YOUR UPLOADED PAGE</span><h3>Kanji Master · visible pages 14–15</h3><p>ඔබ එවූ photo එකෙන් kanji 30ක් සහ වචන / උදාහරණ 107ක්. මුල් N2 set එකේ නැති මූලික kanji 28කුත් එකතු කළා. මෙය සම්පූර්ණ පොත නොවේ.</p></div><button type="button" onClick={() => selectCollection("book")}>Study this book page</button></div><div className="kanji-stats"><span><b>{cards.length}</b> Study kanji</span><span><b>{cards.filter((c) => c.tile !== void 0).length}</b> AI memory pictures</span><span><b>{reviewed}</b> Reviewed</span><span><b>{due.length}</b> Due / new</span></div><p className="kanji-vocabulary-total"><b>{bundledWords.length.toLocaleString()}</b> bundled study words · මුල් N2 study kanji 367ට අවම වචන 3ක් · hiragana + සිංහල</p><div className="kanji-tools"><label className="kanji-search-label">Find a kanji<input aria-label="Search kanji" placeholder="漢字, ひらがな, සිංහල…" value={query} onChange={(e) => {
    setQuery(e.target.value);
    setLimit(24);
  }} /></label><label>Collection<select aria-label="Kanji collection" value={filter} onChange={(e) => {
    setFilter(e.target.value);
    setLimit(24);
  }}><option value="all">All study kanji</option>{studyBooks.map(b => <option key={b.number} value={"word" + b.number}>Word List {b.number} · {b.positions.size} kanji</option>)}<option value="book">Uploaded book page · 30 kanji</option><option value="n2">N2 study list · 367</option><option value="extras">Reference extras · 5</option><option value="illustrated">AI illustrated</option><option value="due">Due & new</option><option value="reviewed">Reviewed</option></select></label><button className="primary" onClick={review}>Review up to 10 kanji</button></div><p className="notice">මෙය නිල JLPT සම්පූර්ණ syllabus එකක් නොව N2 study list එකක්. N3–N5 kanji ද N2 සඳහා අවශ්‍යයි. රූප කතා මතක උපක්‍රම පමණයි; kanji එකේ ඓතිහාසික උපත නොවේ.</p>{notice && <p className="kanji-success" role="status">{notice}</p>}<div className="kanji-result-count" role="status">{visible.length} kanji · {visible.filter((c) => c.story).length} memory stories</div><div className="kanji-gallery">{visible.slice(0, limit).map((c) => <button type="button" className="kanji-tile" key={c.id} aria-label={"Study " + c.kanji} onClick={() => open(c)}><div className="kanji-tile-art">{c.tile !== void 0 ? <MemoryPicture card={c} /> : <KanjiDiagram card={c} />}<span className="kanji-tile-badge">{c.strokes.length} strokes</span></div><div className="kanji-tile-caption"><span lang="ja">{c.kanji}</span><div><b>{c.meaning}</b><small>{[...c.on, ...c.kun].slice(0, 3).join(" · ")}</small><small className="kanji-word-badge">{c.wordCount} study words</small></div></div></button>)}</div>{!visible.length && <div className="empty"><h3>Kanji හමු නොවීය</h3><p>වෙනත් කියවීමක් හෝ සිංහල අර්ථයක් සොයන්න.</p><button onClick={() => {
    setQuery("");
    setFilter("all");
  }}>Show all kanji</button></div>}{visible.length > limit && <button className="kanji-load-more" onClick={() => setLimit(limit + 24)}>Show more kanji ({visible.length - limit} remaining)</button>}<p className="kanji-attribution">Stroke paths & components: <a href="https://kanjivg.tagaini.net/" target="_blank" rel="noreferrer">KanjiVG</a> © Ulrich Apel & contributors · CC BY-SA 3.0. Readings: KANJIDIC / EDRDG via David Gouveia’s kanji-data. <a href={new URL("kanji/NOTICE.md", new URL(import.meta.env.BASE_URL, document.baseURI)).href} target="_blank" rel="noreferrer">Data credits</a></p>{lesson}</section>;
}
function KanjiLesson({ card, record, entries, onAddVocabulary, onSave, onClose, onRate, busy, error, position, total, recall, onPrevious, onNext }) {
  const [revealed, setRevealed] = useState(!recall), [note, setNote] = useState(record?.note || ''), [picture, setPicture] = useState(record?.picture || ''), [status, setStatus] = useState(''), [saving, setSaving] = useState(false), [imageBusy, setImageBusy] = useState(false);
  const [pictureMode, setPictureMode] = useState("shape"), [showGuide, setShowGuide] = useState(false);
  const noteLock = useRef(false);
  const related = useMemo(() => relatedVocabulary(card.kanji, vocabularyIndex, entries), [card.kanji, entries]);
  const shape = shapeFor(card);
  const locked = busy || saving || imageBusy;
  async function saveNote(e) {
    e.preventDefault(); if (noteLock.current || locked) return;
    noteLock.current = true; setSaving(true); setStatus('');
    try {
      await onSave({ id: noteId(card.kanji), kind: 'kanji-note', kanji: card.kanji, note: note.trim(), picture, updated: Date.now() });
      setStatus('Your memory note saved ✓');
    } catch (e) { setStatus(e.message); }
    finally { noteLock.current = false; setSaving(false); }
  }
  async function image(e) {
    const file = e.target.files[0]; if (!file || locked) return;
    if (!['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type) || file.size > 2 * 1024 * 1024) { setStatus('PNG / JPG / WebP / GIF image එකක් තෝරන්න. උපරිම 2 MB.'); return; }
    setImageBusy(true);
    try {
      const reader = new FileReader();
      const uri = await new Promise((resolve,reject) => { reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(file); });
      setPicture(uri); setStatus('Image ready. Save memory note කරන්න.');
    } catch { setStatus('Image එක කියවීමට නොහැක.'); }
    finally { setImageBusy(false); e.target.value = ''; }
  }
  return <Modal title={`Kanji ${card.kanji} · ${position} / ${total}`} onClose={onClose} wide="poster" busy={locked}>
    <div className="kanji-lesson kanji-reference-lesson">
      <div className="kanji-deck-toolbar"><span className="tag">{card.collectionNew ? (card.sourceBook ? 'WORD LIST ' + card.sourceBook : 'ඔබ තෝරාගත් වචනය') : card.pdfNew ? 'WORD LIST 2' : card.referenceExtra ? 'REFERENCE EXTRA' : card.supplement ? 'FOUNDATION' : 'N2 STUDY'}</span><button type="button" disabled={locked} onClick={() => setRevealed(!revealed)}>{revealed ? 'Hide answer · මතකයෙන් බලන්න' : 'Reveal complete card'}</button></div>
      {revealed ? <><div className="shape-controls" role="group" aria-label="Memory picture style"><button type="button" aria-pressed={pictureMode === 'shape'} onClick={() => setPictureMode('shape')}>Shape picture · අකුරේ හැඩය</button><button type="button" aria-pressed={pictureMode === 'meaning'} onClick={() => setPictureMode('meaning')}>Meaning picture · අර්ථය</button><label><input type="checkbox" checked={showGuide} disabled={!!picture} onChange={e => setShowGuide(e.target.checked)}/> නිවැරදි රේඛා සසඳන්න</label></div><p className="shape-help">රූපය මතක උපක්‍රමයක්. ලියන හැඩය පහළ stroke guide එකෙන් ඉගෙනගන්න.{picture && ' ඔබේ සුරැකි රූපය පෙන්වයි.'}</p><KanjiPoster card={pictureMode === 'shape' && !picture ? {...card, story: shape?.story || card.story, shapeSteps: shape?.steps} : card} related={related} note={record?.note} picture={<MemoryPicture card={card} custom={picture} mode={pictureMode} guide={showGuide}/>}/></> : <div className="kanji-recall-front"><span lang="ja">{card.kanji}</span><p>කියවීම, අර්ථය සහ අකුරේ හැඩය මතක් කරන්න.</p><button className="primary" onClick={() => setRevealed(true)}>Reveal meaning, picture & story</button></div>}
      <nav className="kanji-deck-nav" aria-label="Flashcard navigation"><button type="button" disabled={locked || !onPrevious} onClick={onPrevious}>Previous card</button><span>{position} / {total}</span><button type="button" disabled={locked || !onNext} onClick={onNext}>Next card</button></nav>
      {revealed && <>
        <p className="notice">රූප කතාව මතක උපක්‍රමයක් පමණයි. කොටස් දෘශ්‍ය ව්‍යුහය පෙන්වයි; සෑම කොටසක්ම තනි අර්ථයක් ඇති radical එකක් නොවේ.</p>
        <details className="kanji-practice-details"><summary>ලිවීම සහ stroke order පුහුණුව</summary><KanjiWriting card={card}/></details>
        <StudyReferences kanji={card.kanji}/>
        <details className="kanji-practice-details"><summary>සියලුම අදාළ වචන · dictionary එකට එකතු කරන්න</summary><KanjiVocabulary card={card} index={vocabularyIndex} entries={entries} onAdd={onAddVocabulary}/>{card.bookPatterns?.length > 0 && <section className="book-page-patterns"><h3>කියවීමේ රටා</h3><ul>{card.bookPatterns.map(p => <li key={p}>{p}</li>)}</ul></section>}</details>
        <details className="kanji-own-note"><summary>Your own memory note & picture</summary><form onSubmit={saveNote}><label htmlFor="kanji-note">ඔබටම මතක හිටින කතාව</label><textarea id="kanji-note" disabled={locked} value={note} onChange={e => setNote(e.target.value)} maxLength={3000}/><label htmlFor="kanji-picture">Your picture · max 2 MB</label><input disabled={locked} id="kanji-picture" type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={image}/>{picture && <button type="button" disabled={locked} onClick={() => setPicture('')}>Remove custom picture</button>}<button className="primary" disabled={locked}>{saving ? 'Saving…' : 'Save memory note'}</button><p role="status">{status}</p><p className="notice">Card එක මාරු කිරීමට පෙර ඔබේ වෙනස්කම් Save කරන්න.</p></form></details>
        <section className="kanji-rating"><h3>HOW DID YOU DO? · මතක තිබුණාද?</h3>{error && <p role="alert" className="error-banner">{error}</p>}<div className="review-grades">{[['Again','5 min'],['Hard','Sooner'],['Good','Later'],['Easy','Much later']].map(([label,hint],grade) => <button type="button" key={label} disabled={locked} onClick={() => onRate(grade)}><b>{label}</b><small>{hint}</small></button>)}</div></section>
      </>}
    </div>
  </Modal>;
}
