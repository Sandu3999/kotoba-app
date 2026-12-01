import { useState } from "react";
import { compoundPatterns, examClues, nounPrefixes, nounSuffixes } from "../data/word-formation.js";
import "./WordFormation.css";

const sections = [
  { id: "prefixes", label: "Prefixes", jp: "名詞の前（めいしのまえ）", meaning: "නාම පදයට කලින්", equation: ["漢字", "名詞"] },
  { id: "suffixes", label: "Suffixes", jp: "名詞の後（めいしのあと）", meaning: "නාම පදයට පස්සේ", equation: ["名詞", "漢字"] },
  { id: "compounds", label: "Compound words", jp: "形容詞（けいようし）・動詞（どうし）", meaning: "සංයුක්ත වචන", equation: ["語", "語"] },
  { id: "exam", label: "Exam tips", jp: "試験のヒント", meaning: "විභාග ඉඟි", equation: ["漢字", "文脈"] },
];

function Reading({ word, reading }) {
  return (
    <span className="formation-reading" lang="ja">
      <strong>{word}</strong><span>{reading}</span>
    </span>
  );
}

function NounGroups({ groups }) {
  return groups.map(({ title, reading, meaning, note, rows, tip }) => (
    <article className="formation-card" key={title}>
      <div className="formation-card-heading">
        <h3><Reading word={title} reading={reading} /></h3>
        <p lang="si">{meaning}</p>
        <p className="formation-note" lang="si">{note}</p>
      </div>
      <table className="formation-table" aria-label={title + " " + meaning}>
        <thead>
          <tr><th scope="col">漢字</th><th scope="col" lang="si">උදාහරණය සහ තේරුම</th></tr>
        </thead>
        <tbody>
          {rows.map(([kanji, kana, clue, example, exampleKana, translation]) => (
            <tr key={kanji}>
              <th scope="row">
                <Reading word={kanji} reading={kana} />
                <span lang="si">{clue}</span>
              </th>
              <td>
                <Reading word={example} reading={exampleKana} />
                <span lang="si">{translation}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {tip && <p className="formation-tip" lang="si">{tip}</p>}
    </article>
  ));
}

function Compounds() {
  return compoundPatterns.map(({ title, meaning, note, words, sentences }) => (
    <article className="formation-card" key={title}>
      <div className="formation-card-heading">
        <h3 lang="ja">{title}</h3>
        <p lang="si">{meaning}</p>
        <p className="formation-note" lang="si">{note}</p>
      </div>
      <ul className="formation-word-list">
        {words.map(([word, reading, translation]) => (
          <li key={word}>
            <Reading word={word} reading={reading} />
            <span lang="si">{translation}</span>
          </li>
        ))}
      </ul>
      <div className="formation-sentences">
        <h4 lang="si">වාක්‍ය උදාහරණ</h4>
        {sentences.map(([sentence, translation]) => (
          <div className="formation-sentence" key={sentence}>
            <p lang="ja">{sentence}</p>
            <p lang="si">{translation}</p>
          </div>
        ))}
      </div>
    </article>
  ));
}

function ExamTips() {
  return (
    <>
      <ol className="formation-steps" lang="si">
        <li>වචනයේ මුල හෝ අග තියෙන හුරුපුරුදු kanji එක හඳුනාගන්න.</li>
        <li>ඒකෙන් මට්ටමක්, පුද්ගලයෙක් හෝ වෙනත් අදහසක් පෙන්වනවද කියලා හිතන්න.</li>
        <li>වාක්‍යයේ අර්ථයට ගැළපෙන උත්තරය තෝරන්න.</li>
      </ol>
      <article className="formation-card">
        <table className="formation-table" aria-label="විභාගයේදී අර්ථය අනුමාන කරන ඉඟි">
          <thead>
            <tr><th scope="col" lang="si">Kanji සහ ඉඟිය</th><th scope="col" lang="si">උදාහරණයෙන් බලමු</th></tr>
          </thead>
          <tbody>
            {examClues.map(([kanji, cue, word, reading, meaning]) => (
              <tr key={kanji}>
                <th scope="row">
                  <strong className="formation-exam-kanji" lang="ja">{kanji}</strong>
                  <span lang="si">{cue}</span>
                </th>
                <td>
                  <Reading word={word} reading={reading} />
                  <span lang="si">{meaning}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </article>
    </>
  );
}

export default function WordFormation() {
  const [selected, setSelected] = useState("prefixes");
  const section = sections.find(({ id }) => id === selected);

  return (
    <section className="word-formation" aria-labelledby="formation-title">
      <div className="formation-intro">
        <div>
          <h1 id="formation-title">Word Formation</h1>
          <p lang="si">Kanji එක තියෙන තැන බලලා ජපන් වචනවල අර්ථය හඳුනාගන්න.</p>
        </div>
        <div className="formation-equation" aria-hidden="true" lang="ja">
          <span>{section.equation[0]}</span><b>＋</b><span>{section.equation[1]}</span>
        </div>
      </div>

      <div className="formation-switcher" role="group" aria-label="Word formation topics">
        {sections.map(({ id, label, jp }) => (
          <button key={id} type="button" aria-pressed={selected === id} onClick={() => setSelected(id)}>
            <span lang="ja">{jp}</span>
            <strong>{label}</strong>
          </button>
        ))}
      </div>

      <section className="formation-content" aria-labelledby="formation-topic">
        <h2 id="formation-topic" lang="si">{section.meaning}</h2>
        {selected === "prefixes" && <NounGroups groups={nounPrefixes} />}
        {selected === "suffixes" && <NounGroups groups={nounSuffixes} />}
        {selected === "compounds" && <Compounds />}
        {selected === "exam" && <ExamTips />}
      </section>
    </section>
  );
}
