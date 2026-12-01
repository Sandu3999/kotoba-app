import { Icon } from "./Icons.jsx";
import kanjiCounts from "../data/kanji-collection-counts.json";
export const views = [
  ["all", "grid", "My dictionary"],
  ["word", "book", "Vocabulary"],
  ["grammar", "book", "Grammar"],
  ["formation", "grid", "Word Formation"],
  ["saved", "star", "Saved collection"],
  ["docs", "file", "My documents"],
  ["study", "book", "Study & practice"],
  ["kanji", "book", "Kanji studio"],
];
export function Sidebar({ view, onView, onBackup, entries = [], docs = [] }) {
  const counts = {
    all: entries.length,
    word: entries.filter((e) => e.type === "word").length,
    grammar: entries.filter((e) => e.type === "grammar").length,
    saved: entries.filter((e) => e.saved).length,
    docs: docs.length,
    study: entries.length,
    kanji: kanjiCounts.total,
  };
  return (
    <aside>
      <div className="brand">
        <span>言</span>kotoba<small>JAPANESE, IN YOUR WORDS</small>
      </div>
      <div className="nav-label">YOUR WORKSPACE</div>
      <nav aria-label="Main navigation">
        {views.map(([id, icon, title]) => (
          <button
            key={id}
            className={view === id ? "active" : ""}
            aria-current={view === id ? "page" : undefined}
            onClick={() => onView(id)}
          >
            <Icon name={icon} />
            <span>{title}</span>
            {counts[id] != null && <small>{counts[id]}</small>}
          </button>
        ))}
      </nav>
      <div className="sidebar-note">
        <span className="tiny-sprout">✦</span>
        <strong>Small steps. Real progress.</strong>
        <p>
          අද ඉගෙනගන්න වචනය,
          <br />
          හෙට ඔබේ දැනුමක්.
        </p>
        <span className="level-pill">日本語 · JLPT N2</span>
      </div>
      <div className="aside-bottom">
        <button onClick={onBackup}>
          <Icon name="backup" size={17} /> Backup & restore
        </button>
        <span className="local-status">
          <i /> Saved on this device
        </span>
      </div>
    </aside>
  );
}
export function Header({ view, onAdd, onDocuments, theme, onTheme, onBackup }) {
  const title = views.find((v) => v[0] === view)?.[2];
  const descriptions = {
    kanji:"රූප කතා, පාට කොටස් සහ ලිවීම සමඟ kanji මතක තබාගන්න.",
    study:"Flashcards සහ quizzes සමඟ ඔබේ වචන නැවත පුහුණු කරන්න.",
    all: "වචන, ව්‍යාකරණ සහ ඔබේ සටහන් — එකම තැනක.",
    word: "ඔබේ ජපන් වචන එකතුව, ඔබට පහසු සිංහලෙන්.",
    grammar: "ව්‍යාකරණ රටා තේරුම් ගන්න. උදාහරණ සමඟ මතක තියාගන්න.",
    saved: "නැවත බලන්න තෝරාගත් ඔබේ වචන සහ ව්‍යාකරණ.",
    docs: "PDF සහ Word සටහන් එකතු කර අන්තර්ගතය සොයන්න.",
  };
  return (
    <>
      <header className="workspace-header">
        <span className="breadcrumb">
          Workspace <span>/</span> <b>{title}</b>
        </span>
        <div className="header-actions">
          <span className="badge">
            日本語 <span>→</span> සිංහල
          </span>
          <button
            className="icon-button"
            onClick={onBackup}
            aria-label="Backup and restore"
          >
            <Icon name="backup" />
          </button>
          <button
            className="icon-button"
            onClick={onTheme}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
          >
            <Icon name={theme === "dark" ? "sun" : "moon"} />
          </button>
          <span className="avatar" aria-label="Personal workspace">
            学
          </span>
        </div>
      </header>
      {view !== "formation" && <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">
            <span /> YOUR PERSONAL JAPANESE COMPANION
          </div>
          <h1>
            {view === "all" ? (
              <>
                A little practice.
                <br />
                <em>A world of words.</em>
              </>
            ) : (
              title
            )}
          </h1>
          <p lang="si">{descriptions[view]}</p>
          <div className="hero-actions">
            <button className="primary" onClick={onAdd}>
              <Icon name="plus" size={18} /> Add an entry
            </button>
            {view !== "docs" && (
              <button className="secondary" onClick={onDocuments}>
                <Icon name="file" size={17} /> Add documents
              </button>
            )}
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <span className="art-orbit" />
          <span className="art-symbol">学</span>
          <span className="art-stamp">まいにち、少しずつ。</span>
          <span className="art-spark">✦</span>
        </div>
      </section>}
    </>
  );
}
export function Stats({ entries, docs = [] }) {
  return (
    <div className="stats">
      {[
        [
          "book",
          entries.filter((e) => e.type === "word").length,
          "Vocabulary words",
          "Build your word bank",
        ],
        [
          "grid",
          entries.filter((e) => e.type === "grammar").length,
          "Grammar patterns",
          "Understand the structure",
        ],
        [
          "star",
          entries.filter((e) => e.saved).length,
          "Saved for later",
          "Keep the useful ones close",
        ],
        ["file", docs.length, "Study documents", "Your personal references"],
      ].map(([icon, n, label, help]) => (
        <div className="stat" key={label}>
          <i>
            <Icon name={icon} />
          </i>
          <div>
            <small>{label}</small>
            <strong>{n.toString().padStart(2, "0")}</strong>
            <span>{help}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
