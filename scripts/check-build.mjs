import { readFile, access, readdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';
const root = resolve('dist');
const html = await readFile(join(root, 'index.html'), 'utf8');
const bundle = html.match(/<script[^>]+src="([^"]+)"/);
if (!bundle) throw new Error('Built entry script is missing.');
const base = new URL(bundle[1], 'https://build.test/').pathname.replace(/assets\/[^/]+$/, '');
async function exists(path) { await access(join(root, path)); }
for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  if (/^(https?:|data:)/.test(match[1])) continue;
  const path = new URL(match[1], 'https://build.test' + base).pathname;
  if (!path.startsWith(base)) throw new Error('Asset escapes deployment path: ' + path);
  await exists(decodeURIComponent(path.slice(base.length)));
}
for (const name of await readdir(join(root, 'assets'))) {
  if (!name.endsWith('.css')) continue;
  const css = await readFile(join(root, 'assets', name), 'utf8');
  for (const [, raw] of css.matchAll(/url\(["']?([^\)"']+)["']?\)/g)) {
    if (/^(data:|https?:)/.test(raw)) continue;
    const path = new URL(raw, 'https://build.test' + base + 'assets/' + name).pathname;
    if (!path.startsWith(base)) throw new Error('CSS asset escapes deployment path: ' + path);
    await exists(decodeURIComponent(path.slice(base.length)));
  }
}
for (const path of ['vendor/jszip.min.js', 'vendor/pdfjs/pdf.min.mjs', 'vendor/pdfjs/pdf.worker.min.mjs', 'vendor/ocr/worker.min.js', 'vendor/ocr/tesseract-core-simd-lstm.wasm.js', 'vendor/ocr/languages/jpn.traineddata.gz', 'vendor/ocr/languages/sin.traineddata.gz', 'vendor/ocr/languages/eng.traineddata.gz', 'kanji/memory-atlas.png', 'kanji/memory-nature.png', 'kanji/memory-landscape.png', 'kanji/memory-everyday.png', 'kanji/memory-objects.png', 'fonts/noto-sans-sinhala-sinhala-400-normal.woff2', 'fonts/noto-sans-sinhala-sinhala-600-normal.woff2']) await exists(path);
const manifest = JSON.parse(await readFile(join(root, 'manifest.webmanifest'), 'utf8'));
if (new URL(manifest.start_url, 'https://build.test' + base).pathname !== base) throw new Error('Home Screen entry does not stay in deployment path.');
console.log('Build verified: scripts, Sinhala fonts, PDF/OCR readers, illustrations and Home Screen paths (' + base + ').');

for (let i = 1; i <= 20; i++) await exists("kanji/memory-complete-" + String(i).padStart(2, "0") + ".webp");
console.log("Original memory collection: 400 mapped cards, including 20 completion sheets and 5 reference illustrations.");

await exists("kanji/memory-reference-five.webp");

for (let i = 1; i <= 25; i++) await exists("kanji/shape-memory-" + String(i).padStart(2, "0") + ".webp");
console.log("Shape picture assets verified: 25 sheets / 400 cards.");

await exists("materials/word-list-2.pdf");
for (let i = 1; i <= 13; i++) {
  const sheet = String(i).padStart(2, "0");
  for (const type of ["shape", "scene"]) await exists("kanji/word2-" + type + "-" + sheet + ".webp");
}
console.log("Word List 2 verified: source PDF and both picture sets for 193 additional cards.");

const catalog = JSON.parse(await readFile(new URL("../src/data/study-word-list-cards.json", import.meta.url), "utf8"));
const sheets = [...new Set(catalog.map(c => c.shapeAtlas.slice(-2)))];
for (const n of [1,3,4,5,6]) await exists("materials/word-list-" + n + ".pdf");
for (const sheet of sheets) for (const kind of ["shape","scene"]) await exists("kanji/collections-" + kind + "-" + sheet + ".webp");
console.log("All six PDFs and both illustration sets for the expanded flashcards are present.");
