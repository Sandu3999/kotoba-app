import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {findKanji,writingPoint,hiraganaToKatakana,mnemonicFor} from '../src/services/kanji.js';
import {illustratedStories,extraStories} from '../src/data/kanji-stories.js';
import {validateBackup} from '../src/services/backup.js';
const base=JSON.parse(await readFile(new URL('../src/data/kanji-n2-base.json',import.meta.url),'utf8'));
const meanings=JSON.parse(await readFile(new URL('../src/data/kanji-sinhala.json',import.meta.url),'utf8'));
const cards=base.map(c=>({...c,meaning:meanings[c.kanji],tile:illustratedStories[c.kanji]?.[0]}));
test('all 367 N2 study cards have Sinhala, readings, and complete non-overlapping component paths',()=>{
 assert.equal(cards.length,367);assert.equal(new Set(cards.map(c=>c.id)).size,367);
 for(const c of cards){assert.ok(/[\u0D80-\u0DFF]/.test(c.meaning),c.kanji);assert.ok(c.on.length+c.kun.length>0,c.kanji);assert.ok(c.strokes.length>0,c.kanji);assert.ok(c.strokes.every(p=>p.startsWith('M')),c.kanji);const indices=c.parts.flatMap(p=>p.strokes);assert.equal(new Set(indices).size,c.strokes.length,c.kanji);assert.equal(indices.length,c.strokes.length,c.kanji);}
});
test('all picture stories link to real cards and a unique atlas tile',()=>{
 assert.equal(Object.keys(illustratedStories).length,16);const tiles=new Set();for(const [k,v] of Object.entries(illustratedStories)){assert.ok(cards.some(c=>c.kanji===k),k);assert.ok(v[0]>=0&&v[0]<16);tiles.add(v[0]);assert.ok(v[1]&&v[2]&&v[3]&&v[4]);}assert.equal(tiles.size,16);
});
test('search finds kana variants, Sinhala, illustration and review filters',()=>{
 assert.ok(findKanji(cards,'しん').some(c=>c.kanji==='森'));assert.ok(findKanji(cards,'シン').some(c=>c.kanji==='森'));assert.ok(findKanji(cards,'විල').some(c=>c.kanji==='湖'));assert.equal(findKanji(cards,'','illustrated').length,16);
 const r=[{kind:'review',entryId:cards[0].id,due:2000}];assert.equal(findKanji(cards,'','reviewed',r).length,1);assert.equal(findKanji(cards,'','due',r,1000).length,366);
 assert.equal(hiraganaToKatakana('しんりん'),'シンリン');assert.ok(mnemonicFor(cards[0]).includes(cards[0].meaning));
});
test('writing scales touch coordinates into kanji space and clamps outside drags',()=>{
 const r={left:10,top:20,width:218,height:218};assert.deepEqual(writingPoint(r,119,129),{x:54.5,y:54.5});assert.deepEqual(writingPoint(r,-5,300),{x:0,y:109});
});
test('backup accepts kanji memory notes and rejects unsafe image URLs and collisions',()=>{
 const b={app:'kotoba',version:1,entries:[],docs:[],study:[{id:'kanji-note:森',kind:'kanji-note',kanji:'森',note:'ගස් තුන',picture:'data:image/png;base64,YQ=='}]};assert.equal(validateBackup(b),b);
 assert.throws(()=>validateBackup({...b,study:[{...b.study[0],picture:'javascript:alert(1)'}]}));assert.throws(()=>validateBackup({...b,study:[{...b.study[0],id:'seeded'}]}));
});
