import fs from 'node:fs';
const source=new URL('../src/data/kanji-vocabulary.txt',import.meta.url);
const words=new Map();
for(const line of fs.readFileSync(source,'utf8').trim().split(/\r?\n/)){
 for(const term of line.split(';')){
  const fields=term.split('~');if(fields.length!==3||fields.some(f=>!f.trim()))throw new Error('Invalid vocabulary row: '+term);
  const [jp,reading,meaning]=fields.map(x=>x.trim());
  if(!/^[\p{Script=Hiragana}ー・\s]+$/u.test(reading))throw new Error('Reading must be hiragana: '+jp);
  if(!/[\u0d80-\u0dff]/u.test(meaning))throw new Error('Sinhala missing: '+jp);
  const key=jp+'|'+reading;if(words.has(key)&&words.get(key).meaning!==meaning)throw new Error('Conflicting duplicate: '+key);
  words.set(key,{jp,reading,meaning});
 }
}
const output=[...words.values()];fs.writeFileSync(new URL('../src/data/kanji-vocabulary.json',import.meta.url),JSON.stringify(output));
const cards=JSON.parse(fs.readFileSync(new URL('../src/data/kanji-n2-base.json',import.meta.url),'utf8'));
const counts=cards.map(c=>({kanji:c.kanji,count:output.filter(w=>w.jp.includes(c.kanji)).length}));
if(counts.some(c=>c.count<3))throw new Error('Fewer than 3 words: '+JSON.stringify(counts.filter(c=>c.count<3)));
console.log(JSON.stringify({words:output.length,kanji:counts.length,minWordsPerKanji:Math.min(...counts.map(c=>c.count)),wordLinks:counts.reduce((n,c)=>n+c.count,0)}));
