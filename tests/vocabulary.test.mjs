import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {additionalArt} from '../src/data/kanji-art.js';
import {illustratedStories} from '../src/data/kanji-stories.js';
import {buildVocabularyIndex,filterVocabulary,relatedVocabulary,vocabularyKey} from '../src/services/vocabulary.js';
import {findKanji} from '../src/services/kanji.js';
const words=JSON.parse(fs.readFileSync(new URL('../src/data/kanji-vocabulary.json',import.meta.url)));
const cards=JSON.parse(fs.readFileSync(new URL('../src/data/kanji-n2-base.json',import.meta.url)));
const index=buildVocabularyIndex(words);
test('1095 distinct words have hiragana and Sinhala; every study kanji has at least 3 linked words',()=>{
 assert.equal(words.length,1095);assert.equal(new Set(words.map(vocabularyKey)).size,words.length);
 for(const w of words){assert.match(w.reading,/^[\p{Script=Hiragana}ー・\s]+$/u,w.jp);assert.match(w.meaning,/[\u0d80-\u0dff]/u,w.jp);assert.ok(cards.some(c=>w.jp.includes(c.kanji)),w.jp)}
 for(const c of cards)assert.ok(index.get(c.kanji)?.length>=3,c.kanji);
});
test('same written form with two readings survives; compound links to both kanji',()=>{
 const w=relatedVocabulary('辛',index);assert.equal(w.filter(x=>x.jp==='辛い').length,2);assert.ok(index.get('貯').some(w=>w.jp==='貯蔵'));assert.ok(index.get('蔵').some(w=>w.jp==='貯蔵'));
 assert.equal(filterVocabulary(w,'カライ')[0].reading,'からい');assert.equal(filterVocabulary(w,'වේදනා')[0].reading,'つらい');
});
test('personal dictionary meanings override exact bundled reading without erasing other reading',()=>{
 const own={id:'test',type:'word',jp:'辛い',reading:'からい',meaning:'මගේ තේරුම'};const results=relatedVocabulary('辛',index,[own]);assert.equal(results.find(w=>w.reading==='からい').meaning,own.meaning);assert.ok(results.find(w=>w.reading==='つらい'));assert.equal(results.filter(w=>w.saved).length,1);
});
test('gallery search includes related readings and Sinhala meanings',()=>{
 const c=cards.find(c=>c.kanji==='貯');const enriched={...c,meaning:'ඉතිරි කිරීම',vocabularySearch:index.get('貯').map(w=>Object.values(w).join(' ')).join(' ')};
 assert.equal(findKanji([enriched],'ちょぞう').length,1);assert.equal(findKanji([enriched],'ගබඩා').length,1);
});
test('64 new illustrations map to uncovered kanji; all 80 atlas cells are unique',()=>{
 assert.equal(Object.keys(additionalArt).length,64);const keys=new Set();for(const [k,a] of Object.entries(additionalArt)){assert.ok(cards.some(c=>c.kanji===k),k);assert.ok(!illustratedStories[k],k);assert.ok(a.tile>=0&&a.tile<16);assert.ok(a.hint);const key=a.atlas+':'+a.tile;assert.ok(!keys.has(key));keys.add(key);assert.ok(fs.existsSync(new URL('../public/kanji/memory-'+a.atlas+'.png',import.meta.url)))}assert.equal(keys.size+Object.keys(illustratedStories).length,80);
});
