import { lazy, Suspense, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useCollection } from "./hooks/useCollection.js";
import { filterEntries, searchDocuments } from "./services/search.js";
import { friendlyError } from "./services/errors.js";
import { Sidebar, Header, Stats } from "./components/Layout.jsx";
import { EntryCard, DocumentCard } from "./components/Cards.jsx";
import { EntryEditor } from "./components/EntryEditor.jsx";
import { DocumentUpload } from "./components/DocumentUpload.jsx";
import { DocumentDetails } from "./components/DocumentDetails.jsx";
import { BackupDialog } from "./components/BackupDialog.jsx";
import { SearchQuote } from "./components/SearchQuote.jsx";
import { Modal } from "./components/Modal.jsx";
import WordFormation from "./components/WordFormation.jsx";
import {StudyCenter} from "./components/StudyCenter.jsx";
import {DictionaryProvider} from "./components/WordLookup.jsx";
import {uid} from "./services/storage.js";
import { PhoneGuide } from "./components/PhoneGuide.jsx";
import { filterBookNumber, studyBooks, studyDocuments } from "./services/study-books.js";
import { grammarPdfUrl } from "./services/grammar-n2.js";
import { Icon } from "./components/Icons.jsx";
const KanjiStudio = lazy(()=>import("./components/KanjiStudio.jsx"));
function initialTheme() {
  try {
    return localStorage.getItem("kotoba-theme") || "light";
  } catch {
    return "light";
  }
}
export default function App() {
  const { entries, docs, records, loading, error, refresh, retry, save, drop } =
    useCollection();
  const [view, setView] = useState("all"),
    [filter, setFilter] = useState("all"),
    [query, setQuery] = useState(() => (new URLSearchParams(globalThis.location?.search).get("q") || "").trim().slice(0,180)),
    [studyGlyph, setStudyGlyph] = useState(""),
    [sort, setSort] = useState("default"),
    [editor, setEditor] = useState(null),
    [details, setDetails] = useState(null),
    [quote, setQuote] = useState(null),
    [backup, setBackup] = useState(false),
    [actionError, setActionError] = useState(""),
    [notice, setNotice] = useState(null),
    [deleting, setDeleting] = useState(null),
    [deleteBusy, setDeleteBusy] = useState(false),
    [theme, setTheme] = useState(initialTheme),
    [limit, setLimit] = useState(24);
  const search = useRef(),
    deferred = useDeferredValue(query);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("kotoba-theme", theme);
    } catch {}
  }, [theme]);
  useEffect(() => {
    const handler = (e) => {
      if (
        e.key === "/" &&
        !["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName) &&
        !document.querySelector("dialog[open]")
      ) {
        e.preventDefault();
        search.current?.focus();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);
  useEffect(() => setLimit(24), [view, filter, deferred, sort]);
  useEffect(() => {
    if (!notice || notice.undo) return;
    const timer = setTimeout(() => setNotice(null), 4500);
    return () => clearTimeout(timer);
  }, [notice]);
  function changeView(v) {
    setStudyGlyph("");
    setView(v);
    if (v !== "grammar" && sort === "recent") setSort("default");
    setFilter("all");
    setQuery("");
    setActionError("");
  }
  function saveStudyVocabulary(word) {
    return save("entries", {
      ...word,
      id: uid(),
      type: "word",
      custom: true,
      created: Date.now(),
      explain: "Kanji studio වචන එකතුවෙන් එකතු කළ වචනයකි.",
    });
  }
  function openPdfWords(number) {
    changeView("word");
    setFilter("word" + number);
    setSort("default");
  }
  async function attempt(fn) {
    try {
      setActionError("");
      await fn();
    } catch (e) {
      setActionError(friendlyError(e));
    }
  }
  const rows = useMemo(
    () =>
      view === "docs" || view === "formation"
        ? []
        : filterEntries(entries, { view, filter, query: deferred, sort }),
    [entries, view, filter, deferred, sort],
  );
  const documents = useMemo(() => [...docs, ...studyDocuments], [docs]);
  const results = useMemo(
    () =>
      view === "docs" || (view === "all" && filter === "all" && deferred.trim())
        ? searchDocuments(
            [...documents].sort((a, b) => b.created - a.created),
            deferred,
          )
        : [],
    [documents, view, filter, deferred],
  );
  const visibleRows = rows.slice(0, limit),
    visibleDocs = results.slice(0, Math.max(0, limit - visibleRows.length));
  const activeDoc = details && docs.find((d) => d.id === details.id);
  async function saveEntry(entry) {
    await save("entries", entry);
    setNotice({ text: "Entry saved · එකතු කිරීම සුරැකිණි" });
  }
  async function deleteItem() {
    if (!deleting || deleteBusy) return;
    setDeleteBusy(true);
    try {
      await drop(deleting.store, deleting.value.id);
      setNotice({ text: "Removed from your collection", undo: deleting });
      setDeleting(null);
    } catch (e) {
      setActionError(friendlyError(e));
    } finally {
      setDeleteBusy(false);
    }
  }
  async function undo() {
    if (!notice?.undo) return;
    const item = notice.undo;
    await attempt(async () => {
      await save(item.store, item.value);
      setNotice({ text: "Restored to your collection ✓" });
    });
  }
  const total = rows.length + results.length;
  return (
    <DictionaryProvider entries={entries} onCreate={word=>setEditor({entry:null,prefill:{jp:word}})}>
      <Sidebar
        view={view}
        onView={changeView}
        onBackup={() => setBackup(true)}
        entries={entries}
        docs={documents}
      />
      <main>
        <Header
          view={view}
          onAdd={() => setEditor({ entry: null })}
          onDocuments={() => changeView("docs")}
          theme={theme}
          onTheme={() => setTheme(theme === "dark" ? "light" : "dark")}
          onBackup={() => setBackup(true)}
        />
        {view !== "formation" && (
          <>
            <PhoneGuide onBackup={() => setBackup(true)} />
            <Stats entries={entries} docs={documents} />
          </>
        )}
        {(error || actionError) && (
          <div className="error-banner" role="alert">
            <span>{error || actionError}</span>
            <button onClick={() => (error ? retry() : setActionError(""))}>
              {error ? "Try again" : "Dismiss"}
            </button>
          </div>
        )}
        {view === "formation" ? <WordFormation /> : view==="kanji" ? <Suspense fallback={<p role="status">Loading kanji studio…</p>}><KanjiStudio
          onOpenPdfWords={openPdfWords}
          records={records}
          entries={entries}
          onSave={r => save("meta", r)}
          onAddVocabulary={saveStudyVocabulary}
        /></Suspense> : view==="study" ? <StudyCenter entries={entries} records={records} onSave={r=>save("meta",r)}/> : <section className="collection-panel">
          <div className="collection-heading">
            <div>
              <span className="eyebrow">YOUR KNOWLEDGE, ORGANIZED</span>
              <h2>
                {view === "docs"
                  ? "Document library"
                  : view === "saved"
                    ? "Your saved collection"
                    : view === "grammar"
                      ? "N2 Grammar"
                      : "Explore your collection"}
              </h2>
            </div>
            {view === "grammar" ? (
              <a className="secondary grammar-pdf" href={grammarPdfUrl()} target="_blank" rel="noreferrer">
                <Icon name="file" size={17} /> Grammar N2 PDF
              </a>
            ) : (
              <span className="collection-label">
                {view === "docs" ? "PDF · DOCX · TXT" : "Japanese + සිංහල"}
              </span>
            )}
          </div>
          <div className="tools">
            <div className="search">
              <Icon name="search" />
              <input
                ref={search}
                aria-label="Search dictionary"
                placeholder={
                  view === "docs"
                    ? "Search inside your documents…"
                    : view === "grammar"
                      ? "Search grammar, romaji or සිංහල meaning…"
                      : "Search a word, reading or සිංහල meaning…"
                }
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setQuery("");
                }}
              />
              {query ? (
                <button
                  className="clear-search"
                  aria-label="Clear search"
                  onClick={() => {
                    setQuery("");
                    search.current?.focus();
                  }}
                >
                  <Icon name="close" size={16} />
                </button>
              ) : (
                <kbd>/</kbd>
              )}
            </div>
            {view !== "docs" && (
              <select
                aria-label="Sort entries"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="default">{filterBookNumber(filter) || view === "grammar" ? "PDF order" : "Recently added"}</option>
                {view === "grammar" && <option value="recent">Recently added</option>}
                <option value="az">Japanese A–Z</option>
              </select>
            )}
          </div>
          {view !== "docs" && (
            <div className="tabs" aria-label="Collection filters">
              {[
                ["all", "All entries"],
                ["word", "Vocabulary"],
                ["grammar", "Grammar"],
                ["custom", "My entries"],
              ].filter(([id]) => view !== "grammar" || id === "all" || id === "custom").map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => setFilter(id)}
                  className={filter === id ? "active" : ""}
                  aria-pressed={filter === id}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          {["all","word","saved"].includes(view) && <label className="book-picker dictionary-book-picker">PDF එක අනුව සොයන්න
            <select aria-label="Vocabulary PDF" value={filterBookNumber(filter) || ""} onChange={e => setFilter(e.target.value ? "word" + e.target.value : "all")}>
              <option value="">සියලු එකතු</option>
              {studyBooks.map(b => <option key={b.number} value={b.number}>Word List {b.number}</option>)}
            </select>
          </label>}
          {view === "docs" && (
            <DocumentUpload onSave={(d) => save("docs", d)} />
          )}
          <div className="sectiontop" role="status">
            <span>
              {loading
                ? "Loading your collection…"
                : deferred.trim()
                  ? `${total} results for “${deferred}”`
                  : view === "docs"
                    ? `${documents.length} documents`
                    : `${rows.length} entries in your collection`}
            </span>
            <span className="result-helper">
              {view === "docs"
                ? "Read a result as a popup excerpt"
                : "A little progress, every day."}
            </span>
          </div>
          <div className="grid" aria-busy={loading || query !== deferred}>
            {loading ? (
              Array.from({ length: 4 }, (_, i) => (
                <div className="card skeleton" aria-hidden="true" key={i}>
                  <div />
                  <div />
                  <div />
                </div>
              ))
            ) : (
              <>
                {visibleRows.map((entry) => (
                  <EntryCard
                    key={entry.id}
                    entry={entry}
                    bookNumber={filterBookNumber(filter)}
                    onStudyKanji={setStudyGlyph}
                    onSave={(e) => attempt(() => save("entries", e))}
                    onEdit={(e) => setEditor({ entry: e })}
                    onDelete={(e) =>
                      setDeleting({ store: "entries", value: e })
                    }
                  />
                ))}
                {view !== "docs" && visibleDocs.length > 0 && (
                  <div className="document-heading">
                    <Icon name="file" size={18} /> From your documents{" "}
                    <span>{results.length}</span>
                  </div>
                )}
                {visibleDocs.map((r, i) => (
                  <DocumentCard
                    key={r.doc.id + "-" + i}
                    result={r}
                    onPdfWords={openPdfWords}
                    query={deferred}
                    onDetails={(doc, section) =>
                      deferred.trim()
                        ? setQuote({ id: doc.id, section, query: deferred })
                        : setDetails({ id: doc.id, section })
                    }
                    onDelete={(d) => setDeleting({ store: "docs", value: d })}
                  />
                ))}
              </>
            )}
            {!loading && !total && (
              <div className="empty">
                <div className="empty-icon">
                  <Icon
                    name={query ? "search" : view === "docs" ? "file" : "book"}
                    size={28}
                  />
                </div>
                <h3>
                  {query
                    ? "No matches yet"
                    : view === "saved"
                      ? "Keep your favourites close"
                      : view === "docs"
                        ? "Your notes belong here"
                        : "Start with a word"}
                </h3>
                <p lang="si">
                  {query
                    ? "වෙනත් වචනයක්, කියවීමක් හෝ සිංහල තේරුමක් සොයන්න."
                    : view === "saved"
                      ? "වචනයක තරුව ඔබලා ඔබේ එකතුවට සුරකින්න."
                      : view === "docs"
                        ? "PDF හෝ Word ගොනුවක් එකතු කර එහි වචන සොයන්න."
                        : "ඔබට මතක තියාගන්න අවශ්‍ය වචනයක් එකතු කරන්න."}
                </p>
                {query ? (
                  <button className="secondary" onClick={() => setQuery("")}>
                    Clear search
                  </button>
                ) : (
                  view !== "docs" &&
                  view !== "saved" && (
                    <button
                      className="primary"
                      onClick={() => setEditor({ entry: null })}
                    >
                      ＋ Add your first entry
                    </button>
                  )
                )}
              </div>
            )}
          </div>
          {!loading && total > limit && (
            <div className="load-more">
              <button
                className="secondary"
                onClick={() => setLimit(limit + 24)}
              >
                Show more results <span>({total - limit} remaining)</span>
              </button>
            </div>
          )}
        </section>}
        <footer>
          <span>
            言 <b>kotoba</b> · Made for your Japanese journey.
          </span>
          <button onClick={() => setBackup(true)}>
            <Icon name="backup" size={14} /> Backup your progress
          </button>
        </footer>
        <p className="notice storage-notice">
          <span className="status-dot" /> Saved on this browser · වෙනත් device
          එකකට යන්න කලින් backup එකක් ගන්න.
        </p>
      </main>
      {studyGlyph && (
        <Suspense fallback={null}>
          <KanjiStudio
            key={studyGlyph}
            previewGlyph={studyGlyph}
            onClosePreview={() => setStudyGlyph("")}
            records={records}
            entries={entries}
            onSave={r => save("meta", r)}
            onAddVocabulary={saveStudyVocabulary}
          />
        </Suspense>
      )}
      {editor && (
        <EntryEditor
          entry={editor.entry}
          initialValues={editor.prefill}
          defaultType={view === "grammar" ? "grammar" : "word"}
          onSave={saveEntry}
          onClose={() => setEditor(null)}
        />
      )}
      {quote && documents.find((d) => d.id === quote.id) && (
        <SearchQuote
          doc={documents.find((d) => d.id === quote.id)}
          section={quote.section}
          query={quote.query}
          onClose={() => setQuote(null)}
          onDetails={(doc, section) => {
            setQuote(null);
            setDetails({ id: doc.id, section });
          }}
        />
      )}
      {activeDoc && (
        <DocumentDetails
          doc={activeDoc}
          section={details.section}
          query={deferred}
          onSave={(d) => save("docs", d)}
          onClose={() => setDetails(null)}
        />
      )}
      {backup && (
        <BackupDialog
          entries={entries}
          docs={docs}
          onRefresh={refresh}
          onClose={() => setBackup(false)}
        />
      )}
      {deleting && (
        <Modal
          title="Remove from collection?"
          onClose={() => !deleteBusy && setDeleting(null)}
        >
          {actionError && <p role="alert">{actionError}</p>}
          <p className="delete-name">
            {deleting.value.jp || deleting.value.name}
          </p>
          <p lang="si">
            මෙය ඉවත් කරන්නද? ඉවත් කළ පසු පහළ message එකේ Undo ඔබලා නැවත ගන්න
            පුළුවන්.
          </p>
          <div className="actions">
            <button
              className="secondary"
              disabled={deleteBusy}
              onClick={() => setDeleting(null)}
            >
              Keep it
            </button>
            <button
              className="danger-button"
              disabled={deleteBusy}
              onClick={deleteItem}
            >
              {deleteBusy ? "Removing…" : "Remove"}
            </button>
          </div>
        </Modal>
      )}
      {notice && (
        <div className="toast" role="status">
          <span>✓ {notice.text}</span>
          {notice.undo && <button onClick={undo}>Undo</button>}
          <button
            onClick={() => setNotice(null)}
            aria-label="Dismiss notification"
          >
            <Icon name="close" size={15} />
          </button>
        </div>
      )}
    </DictionaryProvider>
  );
}
