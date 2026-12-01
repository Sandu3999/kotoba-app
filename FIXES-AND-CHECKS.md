# Kotoba personal phone: pre-push fixes

## Fixed
- Cancelled document reads cannot return an indexed file for saving. PDF load/render tasks and OCR workers are cleaned up.
- An OCR or PDF-page failure keeps text from successfully read pages and reports affected pages. Reindex retains previously readable OCR text if a rescan fails.
- Backup creation takes a consistent IndexedDB snapshot of entries, original documents and study records. Download/share occurs from an explicit tap after preparation, avoiding the async mobile download activation problem. A download request is not reported as a confirmed saved file.
- Malformed/duplicate backup records are rejected before writing. Import writes all stores in one atomic transaction, recalculates document size/MIME, and retains version-1 backup compatibility.
- Search excerpts normalize complete graphemes, including half-width kana with dakuten, rare kanji and Sinhala PDF shaping separators. Source text is preserved.
- Form/review saves use immediate locks, and busy save dialogs cannot be dismissed accidentally. Reindex fields cannot change during a save.
- Paused kanji stroke animation resumes at its current stroke.
- Mobile dictionary tokens stay inline instead of inheriting oversized button heights. Inputs retain 16px text and controls have touch-friendly sizing.
- Home Screen manifest MIME type fixed in Node hosting. Build validation checks scripts, Sinhala fonts, PDF/OCR assets, illustrations and repository URL paths.
- Generated dist files removed from version control; CI rebuilds them from source.

## Verification
Automated regression tests cover search, PDF/OCR failure and cancellation (using a PDF engine adapter), text imports, storage transactions, backup round trips with binary originals, study schedules, quiz choices, kanji data and Node MIME handling. Root and /kotoba-app/ production builds are checked. See npm test and npm run build.

## Limits
No real iPhone file-picker, native share-sheet, handwriting or live OCR end-to-end test was available in this environment. Browser UI verification was unavailable. Automated engine-adapter tests do not establish OCR accuracy on arbitrary scans. Images/OCR can require substantial phone memory; individual uploads remain limited to 20 MB. Backups are limited to 200 MB.

All user data remains local to this browser and URL. Export a backup before switching from the existing ChatGPT-hosted URL to GitHub Pages. No login/cloud sync or paid API was added. This package has not been pushed to your GitHub repository.
