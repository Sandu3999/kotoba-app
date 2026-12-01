import { useEffect, useState } from "react";
import { bookByNumber, bookPageUrl, studyBooks, termsForGlyph } from "../services/study-books.js";

export function StudyBooks({ onStudy, onWords, current }) {
  const [chosen, setChosen] = useState(current || 3);
  useEffect(() => { if (current) setChosen(current); }, [current]);
  const book = bookByNumber.get(chosen);
  return <section className="word2-collection" aria-label="N2 Word Lists">
    <div><h3>N2 Word Lists</h3>
      <label className="book-picker">ඔබේ PDF එක තෝරන්න
        <select aria-label="Study PDF" value={chosen} onChange={e => setChosen(Number(e.target.value))}>
          {studyBooks.map(b => <option key={b.number} value={b.number}>Word List {b.number}</option>)}
        </select>
      </label>
      <p>පිටු {book.pageCount} · කන්ජි {book.positions.size} · වචන සටහන් {book.rows.length}</p>
    </div>
    <div className="word2-actions">
      <button type="button" className="primary" onClick={() => onStudy(book.number)}>කන්ජි පුහුණු වෙන්න</button>
      <button type="button" className="secondary" onClick={() => onWords(book.number)}>වචන බලන්න</button>
      <a href={bookPageUrl(book.number)} target="_blank" rel="noreferrer">මුල් PDF එක</a>
    </div>
  </section>;
}

export function StudyReferences({ kanji }) {
  const terms = termsForGlyph(kanji);
  if (!terms.length) return null;
  return <details className="kanji-practice-details word2-references">
    <summary>PDFවල මේ අකුර යෙදෙන පද ({terms.length})</summary>
    {studyBooks.map(book => {
      const words = terms.filter(w => w.book === book.number);
      return words.length > 0 && <section key={book.number}><h4>Word List {book.number}</h4>
        <ul>{words.map((w,i) => <li key={i}>
          <div><strong lang="ja">{w.jp}</strong><small lang="ja">{w.reading}</small></div>
          <span lang="si">{w.meaning}</span>
          <a href={bookPageUrl(w.book, w.page)} target="_blank" rel="noreferrer">පි. {w.page}</a>
        </li>)}</ul>
      </section>;
    })}
  </details>;
}
