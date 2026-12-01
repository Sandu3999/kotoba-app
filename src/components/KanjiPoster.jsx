import glossary from '../data/kanji-component-glossary.json';
import { hiraganaToKatakana, mnemonicFor } from '../services/kanji.js';
import { componentLabel, posterWords, splitKanji } from '../services/kanji-poster.js';
export function FocusText({ text, kanji }) {
  return <>{splitKanji(text, kanji).map((p,i) => p.focus ? <strong className="kp-focus" key={i}>{p.text}</strong> : <span key={i}>{p.text}</span>)}</>;
}
export function KanjiPoster({ card, related, picture, note }) {
  const { primary, words } = posterWords(card, related);
  return <article className="kanji-poster" aria-label={`${card.kanji} · illustrated flashcard`}>
    <div className="kp-picture">{picture}<span className="kp-art-label">AI memory illustration</span></div>
    <div className="kp-glyph" lang="ja"><span>{card.kanji}</span><small>{card.strokes.length} strokes</small></div>
    <div className="kp-information">
      <dl className="kp-facts"><div><dt>単語の読み</dt><dd lang="ja">{primary.reading}</dd></div><div><dt>漢字の意味</dt><dd lang="si">{card.meaning}</dd></div></dl>
      <p className="kp-reading-note">කියවීම පහළ වචනයට අදාළයි. අනෙක් කියවීම් වචනය අනුව වෙනස් වේ.</p>
      <h3 className="kp-label">漢字の構成 · හැඩ කොටස්</h3>
      <div className="kp-components">{card.parts.map((part, i) => {
        const label = componentLabel(part, glossary, card.kanji);
        return <div className="kp-component-pair" key={i}>{i > 0 && <span className="kp-plus" aria-hidden="true">+</span>}<div className="kp-component">
          {label.glyph ? <b lang="ja">{label.glyph}</b> : <svg viewBox="0 0 109 109" role="img" aria-label="හැඩයේ ඉතිරි රේඛා"><g fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">{part.strokes.map(n => <path d={card.strokes[n]} key={n}/>)}</g></svg>}
          {label.reading && <span lang="ja">{label.reading}</span>}<small lang="si">{label.meaning}</small>
        </div></div>;
      })}</div>
    </div>
    <div className="kp-main-word"><ruby lang="ja"><FocusText text={primary.jp} kanji={card.kanji}/><rt>{primary.reading}</rt></ruby><small lang="si">{primary.meaning}</small></div>
    <section className="kp-memory"><h3>覚え方 · මතක කතාව</h3><p lang="si">{note || mnemonicFor(card)}</p>{card.shapeSteps && <ol className="kp-shape-steps">{card.shapeSteps.map((p,i) => <li key={i}><b>{p.position} · {p.label}</b><span>{p.strokes.length} රේඛා</span></li>)}</ol>}<small>{note ? 'ඔබේ සුරැකි සටහන.' : 'මතක උපක්‍රමයක් පමණයි; ඓතිහාසික උපතක් නොවේ.'}</small></section>
    <section className="kp-example"><h3 className="kp-label">例文 · උදාහරණය</h3><p lang="ja"><FocusText text={card.example.jp} kanji={card.kanji}/></p><p className="kp-example-reading" lang="ja">{card.example.reading}</p><p className="kp-example-meaning" lang="si">{card.example.translation}</p></section>
    <section className="kp-related"><h3>この漢字のことば · අදාළ වචන</h3><dl>{words.map(w => <div key={w.jp + w.reading}><dt><span lang="ja"><FocusText text={w.jp} kanji={card.kanji}/></span><small lang="ja">{w.reading}</small></dt><dd lang="si">{w.meaning}</dd></div>)}</dl></section>
    <div className="kp-all-readings"><span><b>音読み</b> {card.on.map(hiraganaToKatakana).join(' · ') || '—'}</span><span><b>訓読み</b> {card.kun.join(' · ') || '—'}</span></div>
  </article>;
}
