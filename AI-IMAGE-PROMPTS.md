# Complete kanji memory illustrations

315 new story scenes supplement the existing 80 illustrations. Generated with the built-in image tool; no paid runtime API is added to the app. The final app serves compressed WebP sprite sheets. All stories are memory aids, not historical etymologies.

## Shared prompt
One square atlas, exactly 4 columns by 4 rows, equal edge-to-edge cells, no margins or gutters. Independent softly shaded colorful storybook illustrations. Center each subject within the middle 75 percent of each tile. No text, numbers, labels, Japanese characters or logos. Scenes are assigned row-major left to right, top to bottom.

## Scene mapping
See src/data/kanji-complete-art.json for every kanji, English image scene, Sinhala story, atlas name and tile index. Original prompt/story working table: src/data/kanji-memory-scenes.tsv.

All new sheets use a 4 by 4 equal-cell square grid with no text, independent centered storybook scenes and a warm white background. Cells follow the TSV order left-to-right, top-to-bottom; groups contain 16 scenes. Five trailing unused cells in the final sheet are blank.

Correction to sheet 19, row 1 column 3: the child is seen from behind and must raise their own LEFT hand, appearing on the viewer’s left. Only that tile was edited; the other fifteen scenes were preserved.

Generation used the built-in image tool; no runtime paid image API was added. Final assets: public/kanji/memory-complete-01.webp through memory-complete-20.webp.

## Five reference illustrations
Built-in image generation; reference image used for colorful educational anime style only. New 4x4 sheet: vow with raised hand and broken stick; polite notebook request; recognizing a flower with a book; erasing a drawing error; sleeping and dreaming of flight. Remaining eleven cells blank. No text, labels, numbers, kanji or logos. Final asset: public/kanji/memory-reference-five.webp.
