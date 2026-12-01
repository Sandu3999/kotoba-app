import { foldReading } from './vocabulary.js';
/** Select one actual dictionary word, while keeping every reading of a homograph. */
export function posterWords(card, related) {
  const preferred = related.find(w => w.jp === card.word && foldReading(w.reading) === foldReading(card.reading));
  const inExample = [...related].filter(w => card.example.jp.includes(w.jp)).sort((a,b) => b.jp.length - a.jp.length)[0];
  const primary = preferred || inExample || related[0];
  const others = related.filter(w => !(w.jp === primary.jp && foldReading(w.reading) === foldReading(primary.reading)));
  return { primary, words: others.length >= 3 ? others.slice(0, 4) : related.slice(0, 4) };
}
export function splitKanji(text, kanji) {
  return String(text).split(kanji).flatMap((part, i) => i ? [{ text: kanji, focus: true }, { text: part, focus: false }] : [{ text: part, focus: false }]);
}
export function componentLabel(part, glossary, kanji = "") {
  if (glossary[part.label]?.strokeCount && part.strokes.length !== glossary[part.label].strokeCount) return { glyph: '', meaning: 'හැඩ රේඛා සමූහය', reading: '' };
  if (part.label === '月' && '胸脳肩腕腰肌脂臓'.includes(kanji)) return { glyph: '月', reading: 'にくづき', meaning: 'ශරීරය / මස් කොටස' };
  if (part.label === 'other' || /^CDP-/.test(part.label)) return { glyph: '', meaning: 'ඉතිරි රේඛා', reading: '' };
  return { glyph: part.label, ...(glossary[part.label] || { meaning: 'හැඩ කොටස', reading: '' }) };
}
