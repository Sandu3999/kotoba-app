import base from "../data/kanji-n2-base.json" with { type: "json" };
import sinhala from "../data/kanji-sinhala.json" with { type: "json" };
import baseVocabulary from "../data/kanji-vocabulary.json" with { type: "json" };
import bookPage from "../data/book-page.json" with { type: "json" };
import supplements from "../data/kanji-book-supplement.json" with { type: "json" };
import referenceExtras from "../data/kanji-reference-extra.json" with { type: "json" };
import referenceWords from "../data/kanji-reference-words.json" with { type: "json" };
import examples from "../data/kanji-card-examples.json" with { type: "json" };
import completedArt from "../data/kanji-complete-art.json" with { type: "json" };
import pdfCards from "../data/word-list-2-cards.json" with { type: "json" };
import pdfRelated from "../data/word-list-2-related.json" with { type: "json" };
import { additionalArt } from "../data/kanji-art.js";
import { illustratedStories, extraStories } from "../data/kanji-stories.js";
import { bookByNumber, bookPositions, printedTerms } from "./study-books.js";
import moreCards from "../data/study-word-list-cards.json" with { type: "json" };
import moreWords from "../data/study-word-list-related.json" with { type: "json" };
import { buildVocabularyIndex, mergeStudyVocabulary } from "./vocabulary.js";
import { buildStoryCards } from "./kanji-catalog.js";

const originalWords = mergeStudyVocabulary(
  mergeStudyVocabulary(baseVocabulary, bookPage.words), referenceWords, "referenceExtra"
);
export const bundledWords = mergeStudyVocabulary(
  mergeStudyVocabulary(originalWords, printedTerms, "studyList"), [...pdfRelated, ...moreWords], "supplemental"
);
export const vocabularyIndex = buildVocabularyIndex(bundledWords);
export const cards = buildStoryCards({
  base, supplements, referenceExtras, pdfCards: [...pdfCards, ...moreCards], pdfOrder: bookByNumber.get(2).positions, bookPositions, sinhala, bookPage,
  illustratedStories, extraStories, additionalArt, completedArt, examples, vocabularyIndex
});
