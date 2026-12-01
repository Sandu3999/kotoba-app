import test from 'node:test';
import assert from 'node:assert/strict';
import 'fake-indexeddb/auto';
import { initialize, getAll, put, remove, mergeBackup, collectionSnapshot, database } from '../src/services/storage.js';
import { prepareBackup, importBackup, validateBackup } from '../src/services/backup.js';
const entry = { id: 'personal', jp: '覚える', type: 'word', meaning: 'මතක තබාගන්න', reading: 'おぼえる', saved: true, created: 1 };
test('existing personal data survives initialization and repeated opens', async () => {
  await put('entries', entry);
  await Promise.all([initialize(), initialize()]);
  assert.deepEqual((await getAll('entries')).find(e => e.id === entry.id), entry);
  await remove('entries', 'seed-v1'); // unrelated IDs must not remove personal records
  assert.equal((await getAll('entries')).some(e => e.id === entry.id), true);
});
test('failed multi-store restore rolls back all writes', async () => {
  const before = await collectionSnapshot();
  await assert.rejects(mergeBackup([{ ...entry, id: 'should-rollback' }], [{ name: 'missing key' }]));
  assert.deepEqual(await collectionSnapshot(), before);
});
test('export/import round trip preserves Japanese, Sinhala, binary originals and review records', async () => {
  const doc = { id: 'doc', name: 'සටහන්.txt', mime: 'text/plain', sections: [{ label: 'Section 1', text: '覚える · මතකය' }], blob: new Blob(['覚える · මතකය'], { type: 'text/plain' }), size: 999999 };
  const review = { id: 'review:personal', kind: 'review', entryId: 'personal', interval: 3, due: 1000 };
  await mergeBackup([entry], [doc], [review]);
  const file = await prepareBackup();
  assert.match(file.name, /^kotoba-backup-.*\.json$/);
  const payload = validateBackup(JSON.parse(await file.text()));
  assert.equal(payload.study.some(r => r.id === review.id), true);
  await remove('entries', entry.id); await remove('docs', doc.id); await remove('meta', review.id);
  await importBackup(file);
  const snapshot = await collectionSnapshot();
  const restored = snapshot.docs.find(d => d.id === doc.id);
  assert.equal(await restored.blob.text(), await doc.blob.text());
  assert.equal(restored.size, restored.blob.size); // never trust stale/malformed backup metadata
  assert.deepEqual(snapshot.entries.find(e => e.id === entry.id), entry);
  assert.deepEqual(snapshot.study.find(r => r.id === review.id), review);
});
test('malformed restore leaves the existing collection unchanged', async () => {
  const before = await collectionSnapshot();
  const invalid = { app: 'kotoba', version: 1, entries: [{ ...entry, id: 'never-written' }], docs: [{ id: 'broken', name: 'a.pdf', data: 'data:application/pdf;base64,not!base64' }] };
  await assert.rejects(importBackup(new File([JSON.stringify(invalid)], 'invalid.json')));
  assert.deepEqual(await collectionSnapshot(), before);
});
test('backup validation rejects duplicate IDs, broken review/quiz counts and wrong text types', () => {
  const empty = { app: 'kotoba', version: 1, entries: [], docs: [] };
  for (const data of [
    { ...empty, entries: [entry, entry] },
    { ...empty, entries: [{ ...entry, saved: 'yes' }] },
    { ...empty, study: [{ id: 'session:bad', kind: 'quiz', total: 4, correct: 5 }] },
    { ...empty, study: [{ id: 'review:a', kind: 'review', entryId: 'a', interval: -1, due: 1 }] },
    { ...empty, docs: [{ id: 'd', name: 'd.txt', data: 'data:text/plain;base64,AA==', mime: {} }] },
    { ...empty, study: [{ id: 'kanji-note:木', kind: 'kanji-note', kanji: '木', note: 'tree', picture: 2 }] }
  ]) assert.throws(() => validateBackup(data));
});
test.after(async () => { (await database()).close(); });
