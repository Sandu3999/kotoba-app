import { mergeBackup, collectionSnapshot } from "./storage.js";
export const MAX_BACKUP_BYTES = 200 * 1024 * 1024;
const MAX_DOCUMENT_BYTES = 20 * 1024 * 1024;
const imageURI = /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/]*={0,2}$/;
const dataURI = /^data:([^;,]*)(?:;[^,]*)?;base64,([A-Za-z0-9+/]*={0,2})$/;
function validId(x) { return typeof x === "string" && x.length > 0 && x.length <= 500; }
function uniqueIds(rows) {
  const ids = new Set();
  for (const row of rows) {
    if (!validId(row?.id) || ids.has(row.id)) throw new Error("Backup එකේ හිස් හෝ නැවත ඇති ID එකක් තිබේ.");
    ids.add(row.id);
  }
}
function optionalText(row, fields) {
  for (const k of fields) if (row[k] != null && typeof row[k] !== "string") throw new Error("Invalid backup text: " + k);
}
function dateFields(row) {
  for (const k of ["created", "updated"]) if (row[k] != null && (!Number.isFinite(row[k]) || row[k] < 0)) throw new Error("Invalid backup date.");
}
export function validateBackup(data) {
  if (data?.app !== "kotoba" || data.version !== 1 || !Array.isArray(data.entries) || !Array.isArray(data.docs))
    throw new Error("නිවැරදි Kotoba backup එකක් තෝරන්න.");
  uniqueIds(data.entries); uniqueIds(data.docs);
  for (const x of data.entries) {
    if (!["word", "grammar"].includes(x.type) || typeof x.jp !== "string" || !x.jp.trim() || typeof x.meaning !== "string" || !x.meaning.trim()) throw new Error("Invalid dictionary entry.");
    optionalText(x, ["reading", "explain", "example", "translation"]);
    dateFields(x);
    for (const k of ["saved", "custom"]) if (x[k] != null && typeof x[k] !== "boolean") throw new Error("Invalid entry flag.");
  }
  for (const d of data.docs) {
    const match = typeof d.data === "string" && d.data.match(dataURI);
    if (typeof d.name !== "string" || !d.name.trim() || !match || match[2].length % 4 !== 0) throw new Error("Invalid document data.");
    const bytes = match[2].length / 4 * 3 - (match[2].endsWith("==") ? 2 : match[2].endsWith("=") ? 1 : 0);
    if (bytes > MAX_DOCUMENT_BYTES) throw new Error("Document exceeds 20 MB.");
    if (d.sections != null && (!Array.isArray(d.sections) || d.sections.some(s => typeof s?.text !== "string" || typeof s.label !== "string" || (s.page != null && (!Number.isInteger(s.page) || s.page < 1))))) throw new Error("Invalid document sections.");
    optionalText(d, ["manualText", "meaning", "explain", "mime", "format", "status", "error"]);
    if (d.size != null && (!Number.isFinite(d.size) || d.size < 0)) throw new Error("Invalid document size.");
    dateFields(d);
  }
  if (data.study !== undefined) {
    if (!Array.isArray(data.study)) throw new Error("Invalid study progress.");
    uniqueIds(data.study);
    for (const r of data.study) {
      if (!["review", "quiz", "kanji-note"].includes(r.kind)) throw new Error("Invalid study record.");
      if (r.kind === "kanji-note" && (typeof r.kanji !== "string" || Array.from(r.kanji).length !== 1 || r.id !== "kanji-note:" + r.kanji || typeof r.note !== "string" || r.note.length > 3000 || (r.picture != null && (typeof r.picture !== "string" || r.picture.length > 2800000 || (r.picture && !imageURI.test(r.picture)))))) throw new Error("Invalid kanji memory note.");
      if (r.kind === "review" && (r.id !== "review:" + r.entryId || !validId(r.entryId) || !Number.isFinite(r.due) || r.due < 0 || !Number.isFinite(r.interval) || r.interval < 0)) throw new Error("Invalid review schedule.");
      if (r.kind === "quiz" && (!r.id.startsWith("session:") || !Number.isInteger(r.correct) || !Number.isInteger(r.total) || r.total < 1 || r.correct < 0 || r.correct > r.total)) throw new Error("Invalid quiz progress.");
      if (r.kind === "review") {
        for (const k of ["reps", "lapses"]) if (r[k] != null && (!Number.isInteger(r[k]) || r[k] < 0)) throw new Error("Invalid review count.");
        if (r.grade != null && ![0, 1, 2, 3].includes(r.grade)) throw new Error("Invalid review grade.");
      }
      if (r.kind === "quiz" && r.mistakes != null && (!Array.isArray(r.mistakes) || r.mistakes.some(id => !validId(id)))) throw new Error("Invalid quiz mistakes.");
      dateFields(r);
    }
  }
  return data;
}
async function blob64(blob) {
  if (!(blob instanceof Blob)) throw new Error("Document original file එක නැහැ. එය නැවත upload කරන්න.");
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = "";
  for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return "data:" + (blob.type || "application/octet-stream") + ";base64," + btoa(binary);
}
export async function prepareBackup() {
  const { entries, docs, study } = await collectionSnapshot();
  const packed = [];
  for (const { blob, ...meta } of docs) packed.push({ ...meta, data: await blob64(blob) });
  const file = new File([JSON.stringify({ app: "kotoba", version: 1, entries, docs: packed, study })], "kotoba-backup-" + new Date().toISOString().slice(0, 10) + ".json", { type: "application/json" });
  if (file.size > MAX_BACKUP_BYTES) throw new Error("Backup එක 200 MB ඉක්මවයි. අවශ්‍ය නැති documents ඉවත් කර නැවත උත්සාහ කරන්න.");
  return file;
}
// Called directly from a second user tap, after preparation finishes: iPhone-safe activation.
export function downloadBackup(file) {
  const url = URL.createObjectURL(file), a = document.createElement("a");
  a.href = url; a.download = file.name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
export async function importBackup(file) {
  if (!file || file.size > MAX_BACKUP_BYTES) throw new Error("Kotoba JSON backup එකක් තෝරන්න. උපරිම 200 MB.");
  let parsed;
  try { parsed = JSON.parse(await file.text()); }
  catch { throw new Error("JSON backup එක කියවිය නොහැක. නිවැරදි Kotoba export file එක තෝරන්න."); }
  const data = validateBackup(parsed), docs = [];
  for (const { data: uri, ...meta } of data.docs) {
    const [, mime, encoded] = uri.match(dataURI), binary = atob(encoded);
    const blob = new Blob([Uint8Array.from(binary, c => c.charCodeAt(0))], { type: mime || "application/octet-stream" });
    docs.push({ ...meta, blob, mime: blob.type, size: blob.size });
  }
  await mergeBackup(data.entries, docs, data.study || []);
}
