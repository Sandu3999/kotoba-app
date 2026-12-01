// Compatibility for the original Part 2 data API.
import { bookByNumber, bookPageUrl } from "./study-books.js";
const book = bookByNumber.get(2);
export const pdfRows = book.rows;
export const pdfOrder = book.positions;
export const pdfTerms = book.terms;
export const pdfDocument = book.document;
export const sourcePageUrl = (page = 9, base) => bookPageUrl(2, page, base);
