import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const json = async name => JSON.parse(await readFile(new URL('../src/data/'+name, import.meta.url),'utf8'));
const cards = [...await json('kanji-n2-base.json'), ...await json('kanji-book-supplement.json'), ...await json('kanji-reference-extra.json')];
const art = await json('kanji-shape-art.json');
test('all 400 original card IDs have distinct shape illustrations with complete original stroke coverage', () => {
 assert.equal(cards.length,400);assert.equal(Object.keys(art).length,400);
 const tiles = new Set();
 for(const c of cards){
  const a=art[c.kanji];assert.ok(a,c.kanji);assert.match(a.atlas,/^shape(?:0[1-9]|1\d|2[0-5])$/);
  assert.ok(Number.isInteger(a.tile)&&a.tile>=0&&a.tile<16);tiles.add(a.atlas+':'+a.tile);
  assert.match(a.story,/[\u0d80-\u0dff]/);
  const paths=a.steps.flatMap(p=>p.strokes).sort((a,b)=>a-b);
  assert.deepEqual(paths,c.strokes.map((_,i)=>i),c.kanji+' stroke coverage');
 }
 assert.equal(tiles.size,400);
});
test('all 25 shape sheets are nonempty square WebP images',async()=>{
 for(let i=1;i<=25;i++){
  const b=await readFile(new URL('../public/kanji/shape-memory-'+String(i).padStart(2,'0')+'.webp',import.meta.url));
  assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');assert.ok(b.length>10000);
  assert.equal(b.toString('ascii',12,16),'VP8 ');const width=b.readUInt16LE(26)&0x3fff,height=b.readUInt16LE(28)&0x3fff;assert.equal(width,height);assert.ok(width>=1024);
 }
});
