export const normalize = value => String(value ?? "").normalize("NFKC").toLowerCase();
export const foldReading = value => normalize(value).replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96));
export const vocabularyKey = word => normalize(word.jp).trim() + "|" + foldReading(word.reading).trim();
