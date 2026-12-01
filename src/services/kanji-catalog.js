/** One catalog builder used by the UI and content/render regression checks. */
export function buildStoryCards({ base, supplements, referenceExtras, pdfCards = [], pdfOrder = new Map(), bookPositions = new Map(), sinhala, bookPage, illustratedStories, extraStories, additionalArt, completedArt, examples, vocabularyIndex }) {
  const extraPositions = new Map(Object.keys(completedArt).map((k,i) => [k,80+i]));
  const oldPositions = new Map(Object.keys(additionalArt).map((k,i) => [k,16+i]));
  return [...base, ...supplements, ...referenceExtras, ...pdfCards].map(c => {
    const s = illustratedStories[c.kanji], art = additionalArt[c.kanji] || completedArt[c.kanji], words = vocabularyIndex.get(c.kanji) || [];
    return { ...c, pdfOrder: pdfOrder.get(c.kanji), bookPositions: bookPositions.get(c.kanji), meaning: c.meaning || sinhala[c.kanji] || bookPage.meanings[c.kanji], bookPage: bookPage.kanji.includes(c.kanji), bookOrder: bookPage.kanji.indexOf(c.kanji), bookPatterns: bookPage.patterns[c.kanji] || [], tile: c.tile ?? s?.[0] ?? art?.tile, atlas: c.atlas || (s ? 'original' : art?.atlas), pictureOrder: c.pictureOrder ?? s?.[0] ?? oldPositions.get(c.kanji) ?? extraPositions.get(c.kanji) ?? 1000, story: c.story || s?.[1] || completedArt[c.kanji]?.hint || extraStories[c.kanji] || art?.hint, vocabularySearch: words.map(w => [w.jp,w.reading,w.meaning].join(' ')).join(' '), wordCount: words.length, word: c.word || s?.[2], reading: c.reading || s?.[3], translation: s?.[4], example: c.example || examples[c.kanji] };
  }).sort((a,b) => a.pictureOrder-b.pictureOrder);
}
