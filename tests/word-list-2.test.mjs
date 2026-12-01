import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "fake-indexeddb/auto";
import { cards, vocabularyIndex } from "../src/services/study-collection.js";
import counts from "../src/data/kanji-collection-counts.json" with { type: "json" };
import { pdfRows, pdfTerms, pdfOrder, pdfDocument, sourcePageUrl } from "../src/services/word-list-2-source.js";
import { pdfTermsByKanji, dictionaryAdditions } from "../src/services/word-list-2.js";
import { findKanji } from "../src/services/kanji.js";
import { relatedVocabulary, vocabularyKey } from "../src/services/vocabulary.js";
import { posterWords } from "../src/services/kanji-poster.js";
import { filterEntries, searchDocuments, extractQuotes } from "../src/services/search.js";
import { put, initialize, collectionSnapshot, getAll } from "../src/services/storage.js";

const kana = /^[\p{Script=Hiragana}ー、。？！\s]+$/u;
const sinhala = /\p{Script=Sinhala}/u;
const pdfCards = findKanji(cards, "", "word2");
const newCards = cards.filter(card => card.pdfNew);

test("Part 2 indexes every headword and printed phrase and retains both readings and source pages", () => {
  assert.equal(pdfRows.length, 217);
  assert.equal(new Set(pdfRows.map(vocabularyKey)).size, 217);
  assert.equal(pdfTerms.length - pdfRows.length, 13);
  assert.equal(pdfDocument.sections.length, 10);
  assert.equal(readFileSync("public/materials/word-list-2.pdf").length, pdfDocument.size);
  const glyphs = new Set(pdfTerms.flatMap(w => Array.from(w.jp).filter(k => /\p{Unified_Ideograph}/u.test(k))));
  assert.deepEqual(glyphs, new Set(pdfOrder.keys()));
  for (const row of pdfRows) {
    assert.match(row.reading, kana, row.jp);
    assert.match(row.example.reading, kana, row.jp);
    assert.match(row.meaning, sinhala, row.jp);
    assert.match(row.example.translation, sinhala, row.jp);
    assert.ok(row.page >= 9 && row.page <= 18 && row.example.jp.endsWith("。"), row.jp);
  }
  assert.equal(sourcePageUrl(9, "/kotoba-app/"), "/kotoba-app/materials/word-list-2.pdf#page=1");
  assert.equal(sourcePageUrl(18, "/"), "/materials/word-list-2.pdf#page=10");
});

test("original 593 cards remain unique, including all 50 reused cards linked to printed Part 2 vocabulary", () => {
  assert.equal(cards.length, counts.total);
  assert.equal(cards.filter(c => !c.collectionNew).length, 593);
  assert.equal(new Set(cards.map(c => c.id)).size, cards.length);
  assert.equal(new Set(cards.map(c => c.kanji)).size, cards.length);
  assert.equal(newCards.length, 193);
  assert.equal(pdfCards.length, 243);
  assert.equal(pdfCards.filter(c => !c.pdfNew).length, 50);
  assert.equal(findKanji(cards, "", "n2").length, 367);
  assert.equal(findKanji(cards, "", "book").length, 30);
  assert.equal(findKanji(cards, "", "extras").length, 5);
  assert.equal(pdfCards.find(c => c.pdfOrder === 0).kanji, "刻");
  for (const c of pdfCards) assert.ok(pdfTermsByKanji.get(c.kanji)?.length, c.kanji);
});

test("193 new cards each have a complete stroke diagram, mnemonic, two pictures and at least three real words", () => {
  for (const key of ["atlas", "shapeAtlas"]) {
    assert.equal(new Set(newCards.map(c => c[key] + "/" + c.tile)).size, 193);
  }
  assert.equal(new Set(newCards.map(c => c.story)).size, 193);
  for (const c of newCards) {
    assert.ok(c.on.length + c.kun.length > 0, c.kanji);
    assert.match(c.meaning, sinhala, c.kanji);
    assert.match(c.story, sinhala, c.kanji);
    assert.ok(c.example.jp.includes(c.kanji), c.kanji);
    assert.match(c.example.reading, kana, c.kanji);
    assert.match(c.example.translation, sinhala, c.kanji);
    assert.deepEqual(c.parts.flatMap(p => p.strokes).sort((a, b) => a - b), c.strokes.map((_, i) => i), c.kanji);
    for (const path of c.strokes) assert.match(path, /^M/, c.kanji);
    const words = relatedVocabulary(c.kanji, vocabularyIndex);
    const {primary} = posterWords(c, words);
    assert.ok(words.length >= 3, c.kanji);
    assert.ok(words.every(w => w.jp.includes(c.kanji) && w.reading && sinhala.test(w.meaning)), c.kanji);
    assert.equal(primary.jp, c.word);
    assert.equal(primary.reading, c.reading);
    assert.ok(c.tile >= 0 && c.tile < c.grid ** 2);
    assert.equal(c.grid, c.kanji === "数" ? 1 : 4);
    for (const [key, prefix] of [["atlas","scene"], ["shapeAtlas","shape"]]) {
      const image = readFileSync("public/kanji/word2-" + prefix + "-" + c[key].slice(-2) + ".webp");
      assert.equal(image.toString("ascii", 8, 12), "WEBP");
    }
  }
});

test("dictionary and popup search find kana-only words, homophones, phrases and the source spelling", () => {
  const entries = dictionaryAdditions([]);
  const search = query => filterEntries(entries, { filter: "word2", query }).map(w => w.jp);
  assert.deepEqual(search("かいとう"), ["回答", "解答"]);
  assert.ok(search("もてる").includes("モテる"));
  assert.ok(search("湿める").includes("湿る"));
  assert.ok(search("心に刻む").includes("刻む"));
  const [hit] = searchDocuments([pdfDocument], "心に刻む");
  assert.equal(hit.section.page, 9);
  assert.ok(extractQuotes(hit.section.text,"心に刻む").some(v => v.includes("こころにきざむ")));
  assert.equal(filterEntries(entries, {filter: "word2"})[0].jp, "刻む");
});

test("upgrading an existing phone twice keeps edits, IDs, favorites, reviews and documents", async () => {
  const mine = {id: "mine-before-update", type:"word", custom:true, jp:"刻む", reading:"きざむ", meaning:"මගේ තේරුම", example:"個人の例。", saved:true, created:50};
  const collision = {id:"word2-002", type:"word", jp:"私の単語", reading:"わたしのたんご", meaning:"මගේ වචනය"};
  const review = {id:"review:mine-before-update", entryId:mine.id, kind:"review", due:373, reps:4};
  await Promise.all([put("entries",mine), put("entries",collision), put("meta",{id:"seeded"}), put("meta",review), put("docs",{id:"my-file",name:"my.pdf"})]);
  await Promise.all([initialize(), initialize()]);
  const snapshot = await collectionSnapshot();
  assert.deepEqual(snapshot.entries.find(w => w.id===mine.id), {...mine, word2Row:1});
  assert.deepEqual(snapshot.entries.find(w => w.id===collision.id), collision);
  assert.equal(snapshot.entries.filter(w => w.jp==="刻む").length,1);
  assert.equal(snapshot.entries.filter(w => w.word2Row).length,217);
  assert.deepEqual(snapshot.study,[review]);
  assert.equal(snapshot.docs[0].id,"my-file");
  const imported = snapshot.entries.find(w => w.word2Row === 2);
  await put("entries", {...imported, meaning:"සංස්කරණය කළා", saved:true});
  await initialize();
  assert.equal((await getAll("entries")).find(w => w.id===imported.id).meaning,"සංස්කරණය කළා");
});
