import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve, join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { build } from 'vite';
import { buildStoryCards } from '../src/services/kanji-catalog.js';
import { buildVocabularyIndex, mergeStudyVocabulary, relatedVocabulary } from '../src/services/vocabulary.js';
import { componentLabel, posterWords } from '../src/services/kanji-poster.js';
import { cards as allCards, vocabularyIndex as allWords } from '../src/services/study-collection.js';
import { findKanji } from '../src/services/kanji.js';
import { illustratedStories, extraStories } from '../src/data/kanji-stories.js';
import { additionalArt } from '../src/data/kanji-art.js';
const json = n => JSON.parse(readFileSync(new URL('../src/data/' + n, import.meta.url), 'utf8'));
const base = json('kanji-n2-base.json'), supplements = json('kanji-book-supplement.json'), referenceExtras = json('kanji-reference-extra.json');
const bookPage = json('book-page.json'), examples = json('kanji-card-examples.json');
const vocabularyIndex = buildVocabularyIndex(mergeStudyVocabulary(mergeStudyVocabulary(json('kanji-vocabulary.json'),bookPage.words),json('kanji-reference-words.json'),'referenceExtra'));
const cards = buildStoryCards({ base,supplements,referenceExtras,bookPage,examples,vocabularyIndex,sinhala:json('kanji-sinhala.json'),completedArt:json('kanji-complete-art.json'),illustratedStories,extraStories,additionalArt });
test('the original catalog contains 400 complete cards, preserves original IDs and separates 5 reference extras from N2', () => {
  assert.equal(cards.length,400); assert.equal(new Set(cards.map(c=>c.id)).size,400);
  assert.equal(findKanji(cards,'','n2').length,367); assert.equal(findKanji(cards,'','extras').length,5);
  for(const c of [...base,...supplements]) assert.ok(cards.some(x=>x.id===c.id && x.kanji===c.kanji));
  const tiles = new Set();
  for(const c of cards){
    const location = c.atlas+':'+c.tile; assert.ok(!tiles.has(location),c.kanji); tiles.add(location);
    assert.ok(c.story && c.meaning,c.kanji); assert.ok(c.wordCount>=3,c.kanji);
    assert.ok(c.example.jp.includes(c.kanji),c.kanji);
    assert.match(c.example.reading,/^[\p{Script=Hiragana}ー、。？！\s]+$/u,c.kanji);
    assert.match(c.example.translation,/[\u0d80-\u0dff]/u,c.kanji);
    const {primary,words}=posterWords(c,relatedVocabulary(c.kanji,vocabularyIndex));
    assert.ok(primary.jp.includes(c.kanji),c.kanji); assert.ok(primary.reading,c.kanji); assert.ok(words.length>=3 && words.length<=4,c.kanji);
  }
});
test('reference 誓 matches the requested word, pronunciation, structure and example',()=>{
  const c=cards.find(c=>c.kanji==='誓'); const {primary}=posterWords(c,relatedVocabulary(c.kanji,vocabularyIndex));
  assert.equal(primary.jp,'誓う');assert.equal(primary.reading,'ちかう');assert.equal(c.example.jp,'成功を誓う。');
  assert.deepEqual(c.parts.map(p=>p.label),['折','言']);assert.equal(c.strokes.length,14);
});
test('new stroke diagrams have complete nonoverlapping stroke coverage; unmatched component groups remain visual rather than invented radicals',()=>{
  for(const c of referenceExtras){const strokes=c.parts.flatMap(p=>p.strokes);assert.equal(strokes.length,c.strokes.length,c.kanji);assert.equal(new Set(strokes).size,c.strokes.length,c.kanji);for(const d of c.strokes)assert.match(d,/^M/)}
  const glossary=json('kanji-component-glossary.json');
  const dream=cards.find(c=>c.kanji==='夢');const label=componentLabel(dream.parts[0],glossary,dream.kanji);assert.equal(label.glyph,'');
  assert.match(componentLabel({label:'月',strokes:[0,1,2,3]},glossary,'臓').meaning,/ශරීරය/);
});
test('every study poster component in the entire catalog render complete Japanese, readings, Sinhala and vocabulary without missing values', async()=>{
  const priorMode = process.env.NODE_ENV; process.env.NODE_ENV = 'test';
  const directory=resolve('node_modules/.cache/kotoba-poster-'+process.pid);await fs.mkdir(directory,{recursive:true});
  try{
    const result=await build({configFile:false,logLevel:'silent',esbuild:{jsx:'automatic'},build:{ssr:'src/components/KanjiPoster.jsx',write:false,rollupOptions:{output:{format:'es'}}}});
    const chunk=result.output.find(o=>o.type==='chunk' && o.isEntry);const path=join(directory,'poster.mjs');await fs.writeFile(path,chunk.code);
    const {KanjiPoster}=await import(pathToFileURL(path).href);
    for(const card of allCards){
      const related=relatedVocabulary(card.kanji,allWords);
      const markup=renderToStaticMarkup(createElement(KanjiPoster,{card,related,picture:createElement('span',null,'image')}));
      const text=markup.replace(/<[^>]+>/g,'');
      assert.ok(text.includes(card.example.jp),card.kanji);assert.ok(text.includes(card.example.reading),card.kanji);
      assert.ok(text.includes(card.example.translation),card.kanji);assert.ok(text.includes(card.story),card.kanji);
      assert.ok(!/undefined|NaN/.test(markup),card.kanji);assert.match(markup,/kp-components/);assert.match(markup,/kp-related/);
    }
    const card=cards.find(c=>c.kanji==='誓');
    const own=renderToStaticMarkup(createElement(KanjiPoster,{card,related:relatedVocabulary(card.kanji,vocabularyIndex),picture:createElement('span'),note:'මගේ සුරැකි මතක කතාව'}));
    assert.ok(own.includes('මගේ සුරැකි මතක කතාව'));assert.ok(!own.includes(card.story));
  }finally{await fs.rm(directory,{recursive:true,force:true}); if(priorMode === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = priorMode;}
});
