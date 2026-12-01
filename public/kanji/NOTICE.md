# Kotoba Kanji Studio — data and artwork credits

## Stroke geometry and component structure
KanjiVG, copyright © Ulrich Apel and contributors.
https://kanjivg.tagaini.net/ • https://github.com/KanjiVG/kanjivg
Creative Commons Attribution–ShareAlike 3.0 Unported:
https://creativecommons.org/licenses/by-sa/3.0/
License text: KANJIVG-LICENSE.txt in this directory.

The stroke paths (unchanged coordinates) and component stroke-index groupings in
src/data/kanji-n2-base.json are derived from KanjiVG's default SVGs. Transformations:
extract ordered path strings and top-level component groups; display with new colors,
animation, guidelines, and start markers. These derived path/component fields are
licensed CC BY-SA 3.0. The original full SVGs can be retrieved by the included
scripts/fetch-kanji-data.py maintainer script; runtime makes no requests to GitHub.

## Readings, English glosses and study-level selection
KANJIDIC, © Electronic Dictionary Research and Development Group (EDRDG):
https://www.edrdg.org/wiki/index.php/KANJIDIC_Project
https://www.edrdg.org/edrdg/licence.html
KANJIDIC dictionary data is licensed CC BY-SA 4.0; adapted/translated dictionary
fields in this project retain that license.

Imported through David Gouveia's kanji-data JSON conversion:
https://github.com/davidluzgouveia/kanji-data
Conversion code: MIT; license text KANJI-DATA-LICENSE.txt in this directory.
Only KANJIDIC-derived readings/glosses and the jlpt_new selection are used.
No WaniKani readings, meanings, radicals or mnemonic text are included.
jlpt_new selection traces to Jonathan Waller's study resources:
https://www.tanos.co.uk/jlpt/
This 367-character N2 study subset is not an official complete JLPT syllabus and
is not cumulative with N3–N5. It must not be described as all kanji needed for N2.

## Sinhala learning content and illustrations
Sinhala primary glosses, original memory stories and practice prompts are AI-assisted
learning material created for Kotoba. They simplify meanings for study and do not
replace word-context dictionary definitions. Memory stories illustrate associations;
they are NOT historical etymologies. Structural components need not each be radicals
or independent meaning-bearing characters.

memory-atlas.png is one AI-generated 4×4 picture atlas with 16 original memory scenes.
Row-major tiles: 森 岩 泉 橋 / 植 湖 測 焼 / 蒸 貯 貿 航 / 耕 患 講 編.
Prompt brief: consistent gouache storybook scenes for forest, rock, spring, bridge,
planting, lake, measuring, roasting, steam, saving, trade, sailing, ploughing, worry,
teaching and weaving; equal 4×4 cells, no text or kanji. Generated using the built-in
image-generation tool. Historical/stroke correctness is supplied by the separate
KanjiVG diagrams, not by the artwork. No live paid AI API is used by the app.

Personal memory notes and uploaded pictures belong to the device's user and are
stored in browser IndexedDB; included in that user's exported backup, not in source.

## Additional AI memory artwork and original vocabulary study content
Four additional 4×4 atlases (64 new kanji) were generated with the built-in image tool:
- memory-nature.png: 氷 竹 糸 虫 / 村 貝 池 羽 / 角 谷 麦 林 / 血 星 雲 鉄
- memory-landscape.png: 農 算 線 岸 / 波 根 島 祭 / 温 湯 緑 輪 / 骨 寺 坂 門
- memory-everyday.png: 塩 鼻 胸 脳 / 布 冊 混 震 / 械 厚 税 城 / 乳 肩 腕 腰
- memory-objects.png: 針 菓 河 汗 / 胃 凍 券 舟 / 机 宝 砂 油 / 銅 粉 卵 灯
Prompt brief: strict equal 4×4 grids, separate gouache/cut-paper storybook memory scenes,
ivory background, green/ochre/indigo/coral, no text/kanji/numbers, generous cell margins.
Scenes depict the corresponding objects/actions; they are not historical diagrams.
Mappings and original Sinhala memory hints are in src/data/kanji-art.js.
The 1,095 vocabulary entries and Sinhala study glosses were AI-assisted and curated for
this app; they are not copied from the upstream KanjiVG or WaniKani mnemonic databases.
Written forms may have other readings/senses beyond those selected here. This study
collection makes no claim of exhaustive Japanese vocabulary or official JLPT coverage.
Vocabulary reading QA also compared written-form/reading pairs against JMdict/EDRDG
via scriptin/jmdict-simplified release 3.6.2+20261116213322 (dictionary date 2026-11-16):
https://github.com/scriptin/jmdict-simplified/releases
https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project
The large source dictionary is not bundled in the app; see docs/vocabulary-reading-validation.json.

## Uploaded book-page supplement
The user-provided photo shows portions of printed pages 14–15 of a book the user
identified as Kanji Master N2. The app includes transformed vocabulary, original Sinhala
glosses, reading-pattern explanations and additional examples from the visible material.
The original photograph and full book are not bundled. This is not a complete book copy.
28 additional foundation-kanji stroke datasets use the same KanjiVG attribution and
licenses as the original 367-card collection. Their IDs preserve the original codepoint
scheme so review progress and existing dictionary records remain compatible.

## Reference-style 400-card edition
Five extra practice cards (誓・請・識・誤・夢) use KanjiVG default SVG stroke paths and KANJIDIC-derived readings under the same licenses above. They are explicitly separate from the original N2 study subset. The dictionary data was retrieved through the same kanji-data conversion.

400 contextual example sentences, hiragana readings and Sinhala translations are original AI-assisted study content in src/data/kanji-card-examples.json. They are practice material, not official exam questions.

memory-reference-five.webp contains five new AI-assisted illustration cells, with unused cells left blank. The supplied reference was used for illustration style; text and character shapes in the app are rendered separately. Prompt: a strict 4x4 atlas; first five scenes depict a solemn promise with a broken stick, a polite request for a blue notebook, recognizing a flower, correcting a drawing mistake, and dreaming of flight. No text or generated kanji is used in the artwork.

## N2 Word List (Part 2)

The included study document is **N2 Word List (Part 2)** by Chamil Karunarathne, printed pages 9–18, supplied for the owner's personal study. Its 217 headwords and printed phrases link to their original pages. Sinhala study glosses, pronunciation guides, new example sentences and mnemonic stories were prepared for Kotoba. The 193 additional kanji use KanjiVG writing paths and KANJIDIC reading data under the source licenses credited above. Shape and meaning illustrations are bundled with the app.

## Personal study collections

N2 Word Lists 1, 3, 4, 5 and 6 were supplied by the owner for personal study. The original files are bundled as supplied. Repeated copies of Part 3 have identical contents. Click a page number to compare a study gloss with the original. The new Sinhala explanations and bilingual example sentences were written for this app. The illustrations are learning mnemonics, and writing guides use the KanjiVG and KANJIDIC sources credited above. The additional word 為替 was requested separately.
