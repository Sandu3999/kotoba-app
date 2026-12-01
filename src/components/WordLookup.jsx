import { createContext, useContext, useMemo, useState } from "react";
import { Modal } from "./Modal.jsx";
import { normalize } from "../services/search.js";
const Lookup = createContext(null);
const trimTerm = (s) => normalize(s).replace(/[〜～~（）()]/g, "").trim();
export function DictionaryProvider({ entries, onCreate, children }) {
  const [word, setWord] = useState("");
  const hits = useMemo(() => {
    if (!word) return [];
    const key = trimTerm(word);
    return entries.filter((e) => trimTerm(e.jp) === key || trimTerm(e.reading) === key).slice(0, 8);
  }, [word, entries]);
  return <Lookup.Provider value={setWord}>{children}{word && <Modal title={word} onClose={() => setWord("")}><div className="lookup-source">YOUR DICTIONARY</div>{hits.length ? hits.map((e) => <article className="lookup-entry" key={e.id}><div className="reading">{e.reading}</div><h3>{e.meaning}</h3><p>{e.explain}</p>{e.example && <div className="example"><span lang="ja">{e.example}</span><small>{e.translation}</small></div>}</article>) : <div className="lookup-empty"><p>මෙම වචනය ඔබේ dictionary එකේ තවම නැහැ. එහි තේරුම අතින් එකතු කරන්න.</p><button className="primary" onClick={() => {
    setWord("");
    onCreate(word);
  }}>Add this word</button></div>}</Modal>}</Lookup.Provider>;
}
export function JapaneseText({ text = "" }) {
  const lookup = useContext(Lookup);
  const pieces = useMemo(() => {
    if (typeof Intl.Segmenter === "function") return Array.from(new Intl.Segmenter("ja", { granularity: "word" }).segment(text), (s) => s.segment);
    return text.split(/([\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]+)/u);
  }, [text]);
  return <>{pieces.map((s, i) => lookup && /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(s) ? <button type="button" className="word-token" key={i} aria-label={"Look up " + s} onClick={() => lookup(s)}>{s}</button> : <span key={i}>{s}</span>)}</>;
}
