# Kotoba — React + Node.js

N2 Japanese–Sinhala dictionary, grammar notes සහ searchable PDF / DOCX documents.

## Run කිරීම

Node.js 22 හෝ ඉහළ version එකක් අවශ්‍යයි. ZIP එක extract කර Kotoba folder එක VS Code එකෙන් open කරන්න.

```sh
npm ci
npm run dev
```

Terminal එකේ පෙන්වන local URL එක browser එකෙන් open කරන්න (සාමාන්‍යයෙන් http://localhost:5173).
Source code වෙනස් කළාම Vite මගින් UI update වේ. HTML file එක double-click කර run නොකරන්න.

## Production / Node server

```sh
npm run build
npm start
```

http://localhost:3000 විවෘත කරන්න. Node server එක build කළ React app එක සහ PDF assets serve කරයි.
`GET /api/health` → app status. `PORT` සහ `HOST` environment variables මගින් server address වෙනස් කළ හැක.

Online Kotoba version එක compiled React static build එක serve කරයි. Node server එක local/self-hosted deployment සඳහා ඇතුළත්.
**Node server එකට entries/documents save කරන database API එකක් තවම නැහැ.**

## Project structure

| Path | කාර්යය |
| --- | --- |
| `src/App.jsx` | ප්‍රධාන state සහ screen composition |
| `src/components/` | Sidebar, cards, editor, document details, uploads, backup dialog |
| `src/hooks/useCollection.js` | Collection loading සහ save/delete/refresh |
| `src/services/storage.js` | IndexedDB persistence; පසුව API/database adapter එකක් යෙදිය හැක |
| `src/services/documents.js` | PDF.js / JSZip භාවිතයෙන් document text extraction |
| `src/services/search.js` | Japanese/Sinhala search, snippets, highlights |
| `src/services/backup.js` | Backup validation, export/import |
| `src/data/seed.js` | ආරම්භක vocabulary / grammar entries 12 |
| `src/styles.css` | Responsive UI styles |
| `public/vendor/` | PDF.js, fonts, CMaps, WASM, JSZip සහ licenses |
| `server/app.mjs` | Node HTTP server; API routes පසුව මෙහි එක් කරන්න |
| `server/index.mjs` | Production Node startup |
| `tests/` | Search, backup validation සහ server checks |
| `dist/` | Build කළ app එක; source edit කර නැවත build කරන්න |

## Commands

```sh
npm run dev       # Vite development server
npm run build     # React production build → dist/
npm run preview   # Build preview
npm start         # Node production server
npm test          # Automated checks; build first for server smoke test
```

## පරණ දත්ත

Database name `kotoba-dictionary` සහ schema එක නොවෙනස්ව තබා ඇත. එකම browser/domain එකේ පරණ entries, documents සහ favourites පවතී.
පරණ `{app: "kotoba", version: 1}` backups import කළ හැක.

Browser, device, domain හෝ localhost port මාරු කළොත් පරණ app එකෙන් **Backup & restore → Export backup** කර නව app එකේ **Import backup** කරන්න.
ඔබ browser එකෙන් එකතු කළ documents backup එකෙන් export කරන්න. App එක සමඟ ලබාදෙන Word List 2 PDF එක source ZIP එකෙහි ඇත.

## Features සහ සීමාවන්

- Entries add/edit/delete; Japanese, reading සහ සිංහල search.
- Favourites සහ vocabulary/grammar/custom filters.
- **Word Formation** tab එකෙන් නාම පදවල prefixes සහ suffixes, සංයුක්ත වචන සහ විභාග ඉඟි ජපන් උදාහරණ හා සිංහල තේරුම් එක්ක බලන්න.
- **Grammar → N2 Grammar** හි PDF එකෙන් ගත් අයිතම 194ක් තියෙනවා. එක් එක් card එකේ සිංහල තේරුම, භාවිතය, ජපන් උදාහරණයක්, සිංහල පරිවර්තනය සහ මුල් PDF පිටුවට link එකක් තියෙනවා. ජපන්, romaji හෝ සිංහලෙන් සොයන්න.
- PDF/DOCX/TXT content search; page/section cards, popup excerpts, original download.
- Document details වල සිංහල summary, explanation සහ manual search text.
- ගොනුවකට උපරිම 20 MB.
- Scanned PDF / images සඳහා free browser OCR (Japanese, Sinhala, English). OCR text පරීක්ෂා කර අවශ්‍ය නම් manual search text නිවැරදි කරන්න.
- පරණ `.doc` ගොනු Word/LibreOffice හරහා `.docx` බවට save කර upload කරන්න.
- දත්ත browser IndexedDB තුළ පමණක් සුරැකේ. Cloud sync/login/database තවම නැහැ; backup ගන්න.
- PDF/Word processing browser එකේ සිදු වේ. Uploads server එකට යවන්නේ නැහැ.
- Starter collection එක සම්පූර්ණ N2 syllabus එක නොවේ.

## පසුව develop කිරීම

අලුත් UI සඳහා `src/components/` වෙනස් කරන්න. Database/Firebase/Node API එක් කිරීමේදී `storage.js` සහ `useCollection.js` service boundary භාවිත කරන්න.
PDF parsing වෙනස් කිරීමට `documents.js`; search behavior සඳහා `search.js` වෙනස් කරන්න.

## Static hosting

`npm run build` පසුව `dist/` අන්තර්ගතය deploy කරන්න. `.mjs` JavaScript MIME type සහ `.wasm` application/wasm serve කළ යුතුය.
React, React DOM සහ Vite package versions `package-lock.json` වල lock කර ඇත.
PDF.js 5.6.205 (Apache-2.0) සහ JSZip 3.10.1 (MIT/GPL dual license); license files `public/vendor/` තුළ ඇත.

## Popup quotation update

Search results හි **Read excerpt** click කළ විට PDF/DOCX හි අදාළ වාක්‍ය වෙනම popup card එකක පෙන්වයි. Search term එක කහ පැහැයෙන් highlight නොකරයි. **Document details** මගින් සම්පූර්ණ source එක බලන්න.
Noto Sans Sinhala font files `public/fonts/` තුළ ඇතුළත් (SIL Open Font License); අන්තර්ජාල font service එකක් අවශ්‍ය නැහැ.

## Professional workspace update

- Sidebar counts, four overview cards, refreshed responsive layout and Sinhala typography.
- Light/dark mode (preference saved on this browser).
- `/` keyboard shortcut to focus search, Escape to clear, clear-search button.
- Results load in groups of 24 to keep large collections responsive.
- Remove confirmation and Undo while the removal notification is open. Undo is session-only; export backups for long-term recovery.
- Per-file upload results, document reading progress, password-PDF feedback, storage error messages and reload recovery screen.
- Existing entries, documents, popup quotes and version-1 backups remain compatible. Storage is still browser-local.


## Free learning update

- **My documents:** enable “Read scans & images with free OCR”, select languages, then choose PDF/image files. PDF text pages are read directly; low-text pages are scanned. “Scan with OCR” in document details rescans every page when an existing text layer is broken. Cancel stops the current import; files already completed stay saved. OCR reindex cancellation preserves the previous index.
- **Tap a Japanese word:** in document content, excerpt popups or example sentences, tap an underlined word to open its saved Sinhala meaning. Missing words can be added manually. This lookup uses your own dictionary; it does not generate translations.
- **Study & practice → Flashcards:** reveal the meaning and choose Again / Hard / Good / Easy. Due dates adapt to your rating; Again schedules a review after 5 minutes. Practise all entries is available anytime. Up to 20 cards per session.
- **Study & practice → Practice quiz:** choose vocabulary/grammar, saved-only or question direction. Up to 10 questions per session with four distinct answer choices; at least four different answers are required. Scores and missed words are saved. These are practice questions from your dictionary, not official JLPT exams.
- Reviews and quiz records are included in backups. Earlier version-1 backups still import.

No paid AI API, API key, account, or cloud OCR service is required. Tesseract.js 6.0.1, its WebAssembly runtime and Japanese/Sinhala/English models are included locally. First OCR use downloads these app assets into the browser; large scans can be slow on phones. Recognition can be inaccurate, especially for small Sinhala text, handwriting and tables. There is no automatic AI translation or cross-device sync.

### GitHub Pages

Upload the complete project folder contents, keeping `src/`, `public/`, and `.github/workflows/` intact. Do not upload `node_modules/`. In the repository choose Settings → Pages → Source: GitHub Actions. Push to `main` or run **Deploy Kotoba to GitHub Pages** from Actions. The workflow builds using the repository base path. The app can also run with the Node server above.

OCR runtime and language model notices: `public/vendor/ocr/NOTICE.md`.

## Kanji studio — visual N2 learning

Open **Kanji studio** in the sidebar. It includes **367 N2 study kanji**, each with
Sinhala primary meanings, on/kun readings, authentic KanjiVG stroke paths and colored
component views. This is a study subset, not a complete official N2 syllabus; N3–N5
kanji remain prerequisite knowledge.

- **16 AI-illustrated memory stories**, plus original text stories and visual recall
  prompts across the collection. Pictures and invented stories are mnemonic aids,
  not historical etymologies. Open **Collection → AI illustrated** for the picture set.
- Open a card, recall the meaning, then **Reveal meaning & story**. Examples on the
  illustrated cards include hiragana readings and Sinhala glosses.
- **Stroke order**: Play, pause, reset, step through ordered strokes and choose speed.
- **Trace the shape**: draw over the faint model using touch, pen or mouse. Undo and clear.
- **Write from memory**: model hidden initially; compare your work to the model yourself.
  The app does not automatically grade handwriting or infer actual stroke correctness.
- Save a personal memory note and optional PNG/JPG/WebP/GIF image (up to 2 MB per image).
  Notes, pictures and review schedules persist locally and are included in JSON backups.
- **Review up to 10 kanji** uses the current filtered collection and schedules cards by
  Again/Hard/Good/Easy. No paid AI API is called; the bundled picture assets are pre-generated.

Implementation: `KanjiStudio.jsx`, `KanjiWriting.jsx`, `services/kanji.js`, and
`data/kanji-*.json` / `kanji-stories.js`. The studio loads as a separate JS chunk.
`data/kanji-sinhala.tsv` is the editable primary-gloss source; regenerate its JSON after
editing. `scripts/fetch-kanji-data.py` is a maintainer-only network script that retrieves
source data. Running the app needs no external dictionary/image service. See
`public/kanji/NOTICE.md` for data licenses, derivation and the artwork prompt brief.

Phone/laptop progress still uses separate browser-local stores. Use Backup & restore
for transfer; cloud sync is not included in this update.

## Kanji words & more memory pictures

Every one of the 367 kanji now links to at least 3 words, drawn from **1,095 distinct
study vocabulary entries**. Each entry has a Japanese written form, hiragana reading
and Sinhala study gloss. A shared word is indexed under every study kanji it contains.
Different readings of the same written form remain separate, e.g. 辛い（からい／つらい）.
This is a curated study collection, not every word in the Japanese language and not
an official N2-only vocabulary list. Meanings are concise and context-dependent.

Open a card → Reveal meaning & story → **Words with …**. Search by writing, kana or
Sinhala; Show more words reveals the rest of the matched collection. **Add to dictionary**
saves a word into the existing browser dictionary so ordinary flashcards, quizzes and
backups include it. User dictionary entries containing that kanji are also merged into
the word list; an exact written-form/reading match uses the user's meaning.

AI memory illustrations now cover **80 kanji** (16 previous + 64 new), using five
4×4 atlases under `public/kanji/`. None of the pictures are historical etymology diagrams.
Pictures are bundled and require no paid AI API at runtime.

Vocabulary source: `src/data/kanji-vocabulary.txt` (semicolon-separated records,
`written~hiragana~Sinhala` fields). Run `node scripts/build-kanji-vocabulary.mjs` after
editing it. The builder rejects conflicting duplicates, missing Sinhala/hiragana and
under-covered kanji. UI: `KanjiVocabulary.jsx`; matching: `services/vocabulary.js`;
new artwork mapping and mnemonic captions: `data/kanji-art.js`.

Reading QA: 1,090 written-form/hiragana pairs matched JMdict (2026-11-16 release)
without a mismatched reading. Five productive compounds/phrases were not standalone
entries in that source; details are in `docs/vocabulary-reading-validation.json`.
The dictionary check verifies written-form/readings, not the Sinhala translations.

## Uploaded Kanji Master photo (visible pp. 14–15)

**Study this book page** / **Collection → Uploaded book page** opens the 30 kanji
visible in the user-provided photo, including the cropped 今 and 氏 rows. The 28
foundation kanji missing from the original 367-card N2 subset are now included with
KanjiVG stroke diagrams. Total: **395 study kanji**, including the original N2 set.
The original N2 subset remains selectable separately.

The page contributes 107 distinct written-form/reading pairs with Sinhala glosses,
including a few app-authored examples for productive suffix patterns. De-duplicating
against the existing collection gives **1,199 bundled word/reading pairs** overall.
Special readings include 四日（よっか）, 七日（なのか）, 時計（とけい） and
思いっ切り（おもいっきり）. 市場（しじょう） is supplied in addition to the pictured
市場（いちば） to explain its alternate sense. Prefix/suffix reading patterns such as
〜時 / 〜時間 / 〜時間目 have separate explanatory panels.

This is only the supplied photo's visible content, not the whole book or a claim
of complete book coverage. Unreadable/hidden rows were not reconstructed. The photo
itself is not copied into the published app or source ZIP. Vocabulary and translations
are stored in `book-page.json`; supplemental stroke data in `kanji-book-supplement.json`.
The editable transcription is `book-page-words.txt`; `scripts/build-book-page.py`
rebuilds the page data and fetches any missing licensed stroke paths.

## Native file picker update

Document uploads and JSON backup imports now use a visible, labelled native
`input[type=file]` control. The user taps the actual browser control; no hidden
input or scripted `.click()` is needed. The control remains keyboard accessible,
allows multiple document files, preserves the 20 MB limit and is disabled during
processing. Existing extraction, OCR cancellation and browser-local storage are unchanged.

If an embedded browser does not expose an OS file picker, open the deployed URL
directly in Safari/Chrome and choose **My documents → ගොනු තෝරන්න**. An app cannot
override a host browser's blocked native picker. This update passed production build
and automated checks; live picker verification in the cloud browser was blocked by
its URL security policy. It has not been tested on a physical iPhone in this session.

### N2 Word List · Part 2

Open **Kanji studio → Word List 2** for the 243 characters in the uploaded pages. This brings the collection to 593 unique cards. Each of the 193 additional cards includes a shape picture, a meaning picture, a Sinhala mnemonic and a stroke guide. **Vocabulary → Word List 2** opens the 217 searchable headwords in source order. Their page links open the original PDF. The collection installs on first open and preserves existing personal entries and review history.

### Word Lists 1–6 and 為替

Choose a PDF in **Kanji studio → N2 Word Lists**. Each source collection follows its own printed order. **Vocabulary → Vocabulary PDF** uses the same books and **My documents** opens a searchable transcription or the original PDF page. The six books contain 1,112 source entries. The dictionary keeps both page links for the repeated 解放 entry. Each of the 373 additional PDF characters has a shape picture, a meaning picture, a Sinhala mnemonic, Japanese readings, related vocabulary and a stroke-order guide. The separately requested 為替（かわせ） is searchable in the full dictionary and from its characters 為 and 替.
