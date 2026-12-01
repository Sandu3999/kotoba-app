import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import "fake-indexeddb/auto";
import { bookAdditions } from "../src/services/book-import.js";
import { bookPageUrl, bookPositions, sourcesForEntry, studyBooks, studyDocuments, termsForGlyph } from "../src/services/study-books.js";
import { extractQuotes, filterEntries, searchDocuments } from "../src/services/search.js";
import { cards, vocabularyIndex } from "../src/services/study-collection.js";
import { findKanji } from "../src/services/kanji.js";
import { vocabularyKey } from "../src/services/japanese.js";
import { posterWords } from "../src/services/kanji-poster.js";
import { relatedVocabulary } from "../src/services/vocabulary.js";
import { initialize, put, getAll } from "../src/services/storage.js";
import { dictionaryAdditions } from "../src/services/word-list-2.js";

const sha = bytes => createHash("sha256").update(bytes).digest("hex");
const si = /\p{Script=Sinhala}/u;
const kana = /^[\p{Script=Hiragana}ー、。！？・「」『』〜～…\s]+$/u;
const additions = bookAdditions([]);

test("six searchable PDFs retain source order, every printed row and the correct physical page", () => {
  assert.deepEqual(studyBooks.map(b => b.rows.length), [179,217,194,194,196,132]);
  assert.deepEqual(studyBooks.map(b => b.pageCount), [8,10,9,9,8,7]);
  assert.deepEqual(studyBooks.map(b => b.positions.size), [211,243,100,206,183,83]);
  assert.equal(bookPositions.size, 700);
  for (const book of studyBooks) {
    const pdf = readFileSync("public/materials/word-list-" + book.number + ".pdf");
    assert.equal(pdf.length,book.document.size);
    assert.equal(pdf.subarray(0,5).toString(),"%PDF-");
    if (book.number === 3) assert.equal(sha(pdf), "ae9d20d3d84d2c07d326be52a39ecba78a4250fbc78465416724107e32b24e85");
    for (const [index, row] of book.rows.entries()) {
      assert.equal(row.index,index+1);
      assert.ok(row.jp && si.test(row.meaning),row.jp);
      assert.match(row.reading,kana,row.jp);
      assert.match(row.example.reading,kana,row.jp);
      assert.ok(row.example.jp && si.test(row.example.translation),row.jp);
      assert.ok(book.document.sections.find(section => section.page===row.page).text.includes(row.jp),row.jp);
    }
    assert.match(bookPageUrl(book.number,book.firstPage,"/kotoba-app/"), /\/kotoba-app\/materials\/word-list-[1-6]\.pdf#page=1$/);
    assert.ok(bookPageUrl(book.number,book.firstPage+book.pageCount-1).endsWith("#page="+book.pageCount));
    const gallery = findKanji(cards,"","word"+book.number);
    assert.equal(gallery.length,book.positions.size);
    assert.deepEqual(new Set(gallery.map(c=>c.kanji)),new Set(book.positions.keys()));
    for(const c of gallery) assert.ok(termsForGlyph(c.kanji).some(w=>w.book===book.number),c.kanji);
  }
});

test("repeated meanings retain their source pages while homophones and each PDF's filter are preserved", () => {
  assert.equal(additions.length,1112);
  assert.equal(new Set(additions.map(vocabularyKey)).size,1112);
  const duplicate=additions.find(w=>w.jp==="解放" && w.reading==="かいほう");
  assert.deepEqual(sourcesForEntry(duplicate).filter(r=>r.book===4).map(r=>r.page),[2,4]);
  for (const b of studyBooks) {
    const subset = filterEntries(additions,{filter:"word"+b.number});
    assert.equal(subset.length,new Set(b.rows.map(vocabularyKey)).size);
    assert.equal(subset[0].jp,b.rows[0].jp);
  }
  const homophones=filterEntries(additions,{filter:"word5",query:"けんとう"}).map(e=>e.jp);
  assert.ok(homophones.includes("検討") && homophones.includes("見当"));
  const hits=searchDocuments(studyDocuments,"投げ出す");
  const part3=hits.find(h=>h.doc.bookNumber===3);
  assert.equal(part3.section.page,1);
  assert.ok(extractQuotes(part3.section.text,"投げ出す").some(t=>t.includes("なげだす")));
});

test("all 373 new source characters and the requested 為 have independent pictures, examples and complete writing geometry", () => {
  const added = cards.filter(c=>c.collectionNew);
  assert.equal(cards.length,967);
  assert.equal(added.filter(c=>c.sourceBook).length,373);
  assert.equal(added.length,374);
  for(const field of ["atlas","shapeAtlas"]) assert.equal(new Set(added.map(c=>c[field]+"/"+c.tile)).size,374);
  assert.equal(new Set(added.map(c=>c.story)).size,374);
  for(const c of added) {
    assert.equal(c.id,"kanji:"+c.kanji.codePointAt(0).toString(16).padStart(5,"0"));
    assert.ok(c.on.length+c.kun.length>0,c.kanji);
    assert.ok(si.test(c.meaning)&&si.test(c.story)&&si.test(c.example.translation),c.kanji);
    assert.ok(c.example.jp.includes(c.kanji),c.kanji);
    assert.match(c.example.reading,kana,c.kanji);
    assert.deepEqual(c.parts.flatMap(p=>p.strokes).sort((a,b)=>a-b),c.strokes.map((_,i)=>i),c.kanji);
    const words=relatedVocabulary(c.kanji,vocabularyIndex);
    assert.ok(words.length>=3,c.kanji);
    assert.ok(words.every(w=>si.test(w.meaning)&&w.jp.includes(c.kanji)&&w.reading),c.kanji);
    assert.equal(posterWords(c,words).primary.jp,c.word,c.kanji);
    assert.equal(c.grid,c.shapeAtlas.endsWith("24")?3:4);
    assert.ok(c.tile>=0&&c.tile<c.grid*c.grid,c.kanji);
  }
  const word=filterEntries(additions,{query:"為替"}).find(e=>e.jp==="為替");
  assert.ok(word.requested);
  assert.equal(word.reading,"かわせ");
  assert.equal(sourcesForEntry(word).length,0);
  assert.ok(filterEntries(additions,{query:"かわせ"}).some(e=>e.id===word.id));
  for (const k of "為替") assert.ok(relatedVocabulary(k,vocabularyIndex).some(w=>w.jp==="為替"),k);
});

test("an upgrade from the released Part 2 retains a renamed entry, notes, favorites and old review IDs", async()=>{
  const old = dictionaryAdditions([]);
  const first={...old[0],jp:"私の刻む",meaning:"මගේ තේරුම",saved:true,created:82};
  const personal={id:"my-life",type:"word",jp:"人生",reading:"じんせい",meaning:"මගේ ජීවිත සටහන",saved:true,custom:true};
  const review={id:"review:"+first.id,entryId:first.id,kind:"review",due:900};
  await Promise.all(old.slice(1).map(w=>put("entries",w)));
  await Promise.all([put("entries",first),put("entries",personal),put("meta",review),put("meta",{id:"seeded"}),put("meta",{id:"word-list-2-v1"})]);
  await Promise.all([initialize(),initialize()]);
  const current=await getAll("entries");
  assert.deepEqual(current.find(e=>e.id===first.id),first);
  assert.deepEqual(current.find(e=>e.id===personal.id),personal);
  assert.equal(current.filter(e=>e.jp==="人生").length,1);
  assert.equal(current.filter(e=>e.jp==="刻む").length,0);
  assert.equal(current.filter(e=>e.jp==="為替").length,1);
  assert.ok(filterEntries(current,{filter:"word1",query:"じんせい"}).some(e=>e.id===personal.id));
  assert.deepEqual((await getAll("meta")).find(r=>r.id===review.id),review);
});
