import lessons from "../data/grammar-n2.json" with { type: "json" };
import { foldReading } from "./japanese.js";

const patternKey = value => foldReading(value).trim().replace(/^[~〜]+/, "");
const byNumber = new Map(lessons.map(lesson => [lesson.number, lesson]));
const byPattern = new Map(lessons.map(lesson => [patternKey(lesson.jp), lesson]));
byPattern.set("にかかわらず", byNumber.get(91));

export function grammarSource(entry) {
  if (entry.type !== "grammar") return undefined;
  return byNumber.get(entry.grammarRow) || byPattern.get(patternKey(entry.jp));
}

export function grammarPdfUrl(page, base = import.meta.env?.BASE_URL || "./") {
  return base + "materials/grammar-n2.pdf" + (page ? "#page=" + page : "");
}

export function grammarAdditions(existing) {
  const linked = new Map();
  const ids = new Set(existing.map(entry => entry.id));
  for (const entry of existing) {
    const lesson = grammarSource(entry);
    if (lesson && !linked.has(lesson.number)) linked.set(lesson.number, entry);
  }

  return lessons.flatMap(({ number, jp, reading, meaning, explain, example, translation }) => {
    const prior = linked.get(number);
    if (prior) {
      return [{
        ...prior,
        reading: prior.reading || reading,
        explain: prior.explain || explain,
        example: prior.example || example,
        translation: prior.example ? (prior.translation || (prior.example === example ? translation : "")) : translation,
        grammarRow: number,
      }];
    }

    let id = "grammar-n2-" + String(number).padStart(3, "0");
    while (ids.has(id)) id += "-pdf";
    return [{
      id, type: "grammar", jp, reading, meaning, explain, example, translation,
      grammarRow: number, created: 0, custom: false, saved: false,
    }];
  });
}
