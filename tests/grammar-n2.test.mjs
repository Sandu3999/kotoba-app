import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "fake-indexeddb/auto";
import { initialize, getAll, put } from "../src/services/storage.js";
import { grammarSource, grammarPdfUrl } from "../src/services/grammar-n2.js";
import { filterEntries } from "../src/services/search.js";

test("the Grammar N2 import upgrades an existing collection once and keeps saved edits and review IDs", async () => {
  const existing = {
    id: "seed-1", type: "grammar", jp: "〜に限らず", reading: "〜にかぎらず",
    meaning: "මගේ සටහන", saved: true, created: 1,
  };
  const review = { id: "review:seed-1", kind: "review", entryId: existing.id };
  await put("meta", { id: "seeded" });
  await put("meta", { id: "word-lists-1-6-kawase-v1" });
  await put("meta", review);
  await put("entries", existing);
  await Promise.all([initialize(), initialize()]);
  const rows = filterEntries(await getAll("entries"), { view: "grammar" });
  assert.equal(rows.length, 194);
  assert.deepEqual(rows.map(row => grammarSource(row).number),
    Array.from({ length: 195 }, (_, index) => index + 1).filter(n => n !== 52));
  assert.equal(rows.filter(row => row.id === existing.id).length, 1);
  assert.equal(rows.find(row => row.id === existing.id).meaning, existing.meaning);
  assert.equal(rows.find(row => row.id === existing.id).saved, true);
  assert.deepEqual((await getAll("meta")).find(row => row.id === review.id), review);
  assert.ok(rows.every(row => row.meaning && row.explain && row.example && row.translation));
  for (const query of ["zaru o enai", "ざるをえない", "ざるを得ない", "අකමැති වුණත්"]) {
    assert.ok(filterEntries(rows, { view: "grammar", query }).some(row => row.grammarRow === 194));
  }
  assert.equal(grammarPdfUrl(11, "/kotoba/"), "/kotoba/materials/grammar-n2.pdf#page=11");
  assert.equal(readFileSync("public/materials/grammar-n2.pdf").subarray(0, 5).toString(), "%PDF-");
});
