import test from 'node:test';
import assert from 'node:assert/strict';
import {scheduleReview,dueEntries,makeQuiz,DAY} from '../src/services/study.js';
import {validateBackup} from '../src/services/backup.js';
const entries=Array.from({length:12},(_,i)=>({id:String(i),type:'word',jp:'語'+i,meaning:'meaning '+i}));
test('review grades persist different next dates; again adds a lapse',()=>{
 const now=1000000;const good=scheduleReview('a',null,2,now);assert.equal(good.due,now+3*DAY);
 const again=scheduleReview('a',good,0,now);assert.equal(again.due,now+300000);assert.equal(again.reps,2);assert.equal(again.lapses,1);
 assert.ok(scheduleReview('a',good,3,now).due>scheduleReview('a',good,1,now).due);
 assert.deepEqual(dueEntries([{id:'a'},{id:'b'}],[good],now),[{id:'b'}]);
 assert.equal(dueEntries([{id:'a'}],[good],good.due).length,1);
});
test('quizzes have one correct answer and four distinct choices in both directions',()=>{
 for(const direction of ['jp-si','si-jp'])for(const q of makeQuiz([...entries,{...entries[0],id:'duplicate'}],10,direction)){
 assert.equal(q.choices.length,4);assert.equal(new Set(q.choices.map(c=>c.text)).size,4);assert.equal(q.choices.filter(c=>c.id===q.entry.id).length,1);
 }
 assert.equal(makeQuiz(entries.slice(0,3)).length,0);
});
test('backup keeps v1 compatibility and validates new study records',()=>{
 const old={app:'kotoba',version:1,entries,docs:[]};assert.equal(validateBackup(old),old);
 const study=[scheduleReview('1',null,2),{id:'session:abc',kind:'quiz',correct:8,total:10}];assert.equal(validateBackup({...old,study}).study.length,2);
 assert.throws(()=>validateBackup({...old,study:[{...study[0],id:'seeded'}]}));
 assert.throws(()=>validateBackup({...old,study:[{...study[1],id:'seeded'}]}));
});
