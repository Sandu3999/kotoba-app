import test from 'node:test';
import assert from 'node:assert/strict';
import { extractPDF, indexFile, MAX_FILE_SIZE } from '../src/services/documents.js';
const file = new File(['fake PDF test adapter'], 'notes.pdf', { type: 'application/pdf' });
function setup(pages, controller) {
  const cleaned = [], stats = { destroyed: 0 };
  const pdf = { numPages: pages.length, getPage: async n => ({
    getTextContent: async () => ({ items: [{ str: pages[n - 1], hasEOL: true }] }),
    cleanup: () => cleaned.push(n),
    getViewport: () => ({ width: 100, height: 100 }),
    render: () => ({ promise: Promise.resolve(), cancel() {} })
  }), destroy: async () => { stats.destroyed++; } };
  return { lib: { getDocument: () => ({ promise: Promise.resolve(pdf), destroy: async () => { await pdf.destroy(); controller?.abort(); } }) }, cleaned, stats };
}
test('plain-text uploads become searchable; empty and oversize files have actionable failures', async () => {
  const d = await indexFile(new File(['覚える\nසිංහල සටහන්'], 'notes.txt', { type: 'text/plain' }));
  assert.equal(d.status, 'ready'); assert.match(d.sections[0].text, /සිංහල/);
  await assert.rejects(indexFile(new File([], 'empty.pdf')), /හිස්/);
  await assert.rejects(indexFile({ name: 'large.pdf', size: MAX_FILE_SIZE + 1 }), /20 MB/);
});
test('cancellation after reading text never returns a file for storage', async () => {
  const controller = new AbortController();
  const textFile = { name: 'notes.txt', size: 3, type: 'text/plain', text: async () => { controller.abort(); return 'abc'; } };
  await assert.rejects(indexFile(textFile, () => {}, { signal: controller.signal }), { name: 'AbortError' });
});
test('failed OCR retains original selectable text and previous pages, reporting the exact affected page', async () => {
  globalThis.document = { baseURI: 'https://example.test/kotoba-app/' };
  const { lib, cleaned, stats } = setup(['地域の安全に貢献する。これは十分な長さの文章です。', '短い文']);
  const result = await extractPDF(file, lib, () => {}, {}, async () => { throw new Error('OCR engine unavailable'); });
  assert.equal(result.status, 'ready'); assert.equal(result.sections.length, 2);
  assert.match(result.sections[0].text, /貢献/); assert.equal(result.sections[1].text, '短い文');
  assert.match(result.error, /Page 2/); assert.deepEqual(cleaned, [1, 2]); assert.equal(stats.destroyed, 1);
});
test('cancelled PDF loading destroys the loading task and yields AbortError, not a password message', async () => {
  const controller = new AbortController(); let destroyed = false;
  let reject;
  const promise = new Promise((_, fail) => { reject = fail; });
  const lib = { getDocument() { queueMicrotask(() => controller.abort()); return { promise, destroy: async () => { destroyed = true; reject(new Error('Worker destroyed')); } }; } };
  await assert.rejects(extractPDF(file, lib, () => {}, { signal: controller.signal }), { name: 'AbortError' });
  assert.equal(destroyed, true);
});
test('password protected PDF explains how to recover', async () => {
  let reject;
  const task = { promise: new Promise((_, fail) => { reject = fail; }), destroy: async () => { reject(new Error('Worker destroyed')); } };
  const lib = { getDocument() { queueMicrotask(() => task.onPassword()); return task; } };
  await assert.rejects(extractPDF(file, lib), /Password protected/);
});

test('an unreadable PDF page does not discard the other pages', async () => {
  const { lib, stats } = setup(['first readable page with more than twenty characters', 'broken', 'third readable page with more than twenty characters']);
  const getDocument = lib.getDocument;
  lib.getDocument = () => {
    const task = getDocument();
    task.promise = task.promise.then(pdf => {
      const getPage = pdf.getPage;
      pdf.getPage = n => n === 2 ? Promise.reject(new Error('Invalid page')) : getPage(n);
      return pdf;
    });
    return task;
  };
  const result = await extractPDF(file, lib, () => {}, { ocr: false });
  assert.equal(result.status, 'ready'); assert.equal(result.sections.length, 3);
  assert.match(result.sections[2].text, /third readable/); assert.match(result.error, /Page 2/); assert.equal(stats.destroyed, 1);
});
test('reindex preserves an older OCR page when a rescan fails', async () => {
  const { preserveReadableSections } = await import('../src/services/documents.js');
  const result = preserveReadableSections({ sections: [{ label: 'Page 1', text: '', error: 'OCR failed' }, { label: 'Page 2', text: 'new text' }], status: 'ready' }, [{ label: 'Page 1', text: 'කලින් තිබූ text', ocr: true }, { label: 'Page 2', text: 'old text' }]);
  assert.equal(result.sections[0].text, 'කලින් තිබූ text'); assert.equal(result.sections[1].text, 'new text'); assert.match(result.error, /කලින්/);
});
