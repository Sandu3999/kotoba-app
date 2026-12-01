import { buildVocabularyIndex } from "./vocabulary.js";
import { bookByNumber } from "./study-books.js";
import { bookAdditions } from "./book-import.js";
const part2 = bookByNumber.get(2);
export const pdfTermsByKanji = buildVocabularyIndex(part2.terms);
export const dictionaryAdditions = existing => bookAdditions(existing, [part2]);
