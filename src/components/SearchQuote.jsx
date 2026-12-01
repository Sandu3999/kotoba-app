import { JapaneseText } from "./WordLookup.jsx";
import { bookPageUrl } from "../services/study-books.js";
import { Modal } from "./Modal.jsx";
import { extractQuotes } from "../services/search.js";
export function SearchQuote({ doc, section, query, onDetails, onClose }) {
  const text =
    section?.text ||
    [doc.manualText, doc.meaning, doc.explain].filter(Boolean).join("\n");
  const quotes = extractQuotes(text, query);
  return (
    <Modal title={query || "Document excerpt"} onClose={onClose}>
      <div className="quote-source">
        <span className="tag">
          {doc.format || "DOCUMENT"} · {section?.label || "My notes"}
        </span>
        <p>{doc.name}</p>
      </div>
      <div className="quote-label">{doc.bookNumber ? "Word List " + doc.bookNumber + " · කියවීම් සහ සිංහල අර්ථ සහිත පද සටහන" : "DOCUMENT EXCERPT · උපුටාගත් කොටස"}</div>
      <p className="notice">Japanese වචනයක් touch කර dictionary තේරුම බලන්න.</p>
      {quotes.length ? (
        quotes.map((quote, i) => (
          <blockquote className="quote-text" key={i}>
            <JapaneseText text={quote}/>
          </blockquote>
        ))
      ) : (
        <p>
          මෙම search එක file name හෝ සටහනට ගැළපේ. Document එකේ වචනය සහිත text
          කොටසක් හමු නොවීය.
        </p>
      )}
      {doc.meaning && (
        <div className="quote-note" lang="si">
          <span>ඔබ එකතු කළ සිංහල සටහන</span>
          <p>{doc.meaning}</p>
          {doc.explain && <p>{doc.explain}</p>}
        </div>
      )}
      <div className="actions">
        <button onClick={onClose}>Close</button>
        {doc.bookNumber ? <a className="primary" href={bookPageUrl(doc.bookNumber,section?.page)} target="_blank" rel="noreferrer">මුල් PDF පිටුව ↗</a> : <button className="primary" onClick={() => onDetails(doc, section)}>
          Document details ↗
        </button>}
      </div>
    </Modal>
  );
}
