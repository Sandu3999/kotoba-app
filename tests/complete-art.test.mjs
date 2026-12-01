import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { illustratedStories, extraStories } from '../src/data/kanji-stories.js';
import { additionalArt } from '../src/data/kanji-art.js';
const json = path => JSON.parse(fs.readFileSync(new URL(path, import.meta.url), 'utf8'));
const completed = json('../src/data/kanji-complete-art.json');
const cards = [...json('../src/data/kanji-n2-base.json'), ...json('../src/data/kanji-book-supplement.json')];
test('all 395 study kanji have a Sinhala memory story and a unique AI illustration tile', () => {
  assert.equal(cards.length, 395);
  const locations = new Set(), stories = new Set();
  for (const c of cards) {
    const first = illustratedStories[c.kanji], art = additionalArt[c.kanji] || completed[c.kanji];
    assert.ok(first || art, 'Missing picture: ' + c.kanji);
    const story = first?.[1] || completed[c.kanji]?.hint || extraStories[c.kanji] || art?.hint;
    assert.match(story, /[\u0d80-\u0dff]/u, c.kanji);
    assert.ok(story.length >= 25, c.kanji);
    const tile = first?.[0] ?? art.tile, atlas = first ? 'original' : art.atlas;
    assert.ok(Number.isInteger(tile) && tile >= 0 && tile < 16, c.kanji);
    const location = atlas + ':' + tile;
    assert.ok(!locations.has(location), 'Duplicate tile: ' + c.kanji);
    locations.add(location); stories.add(story);
  }
  assert.equal(locations.size, 395); assert.equal(stories.size, 395);
});
test('315 new pictures cover exactly the missing cards, with 20 valid WebP sheets and no old overrides', () => {
  assert.equal(Object.keys(completed).length, 315);
  const batches = new Set();
  for (const [k, a] of Object.entries(completed)) {
    assert.ok(cards.some(c => c.kanji === k), k);
    assert.ok(!illustratedStories[k] && !additionalArt[k], k);
    assert.match(a.atlas, /^complete(?:0[1-9]|1[0-9]|20)$/);
    assert.ok(a.scene.length > 15, k);
    batches.add(a.atlas);
    const b = fs.readFileSync(new URL('../public/kanji/memory-complete-' + a.atlas.slice(8) + '.webp', import.meta.url));
    assert.equal(b.toString('ascii', 0, 4), 'RIFF'); assert.equal(b.toString('ascii', 8, 12), 'WEBP');
    assert.ok(b.length > 10000);
  }
  assert.equal(batches.size, 20);
  assert.equal(Math.max(...Object.values(completed).filter(a => a.atlas === 'complete20').map(a => a.tile)), 10, 'Blank padding tiles must never be assigned');
});
