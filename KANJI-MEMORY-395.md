# Kanji memory coverage

All 395 bundled study kanji now have a distinct AI illustration and a Sinhala memory story. This is 367 N2 study cards plus 28 foundation cards from the uploaded book-page selection. It is not an official complete JLPT syllabus.

The previous 80 illustrations are retained. The remaining 315 illustrations are in 20 mobile-compressed WebP sprite sheets. Each assigned tile is unique; unused cells in the last sheet are never shown. Runtime image generation, paid APIs and cloud accounts are not used.

Open Kanji studio, select a kanji and tap Reveal meaning & story. Related vocabulary, readings, colored stroke components and writing practice remain available. Your saved custom note and picture take precedence over the bundled memory aid. Existing local record IDs are unchanged.

The scene is a mnemonic for an everyday meaning, not a claim about historical character origins or the only possible meaning. Correct stroke shapes come from the existing KanjiVG diagrams rather than generated glyphs.

Asset mapping and Sinhala stories: src/data/kanji-complete-art.json. Prompt scenes: src/data/kanji-memory-scenes.tsv and AI-IMAGE-PROMPTS.md.
