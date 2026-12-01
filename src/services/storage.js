import { seed } from "../data/seed.js";
export const uid = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
import { grammarAdditions } from "./grammar-n2.js";
import { bookAdditions } from "./book-import.js";
let pending;
export function database() {
  if (!pending) {
    const opening = new Promise((resolve, reject) => {
      if (!globalThis.indexedDB) {
        reject(new Error("Browser storage ලබාගත නොහැක. සාමාන්‍ය browser window එකෙන් විවෘත කරන්න."));
        return;
      }
      const request = indexedDB.open("kotoba-dictionary", 1);
      request.onupgradeneeded = () => {
        for (const name of ["entries", "docs", "meta"])
          if (!request.result.objectStoreNames.contains(name)) request.result.createObjectStore(name, { keyPath: "id" });
      };
      let blocked = false;
      request.onsuccess = () => {
        if (blocked) { request.result.close(); return; }
        const db = request.result;
        db.onclose = () => { pending = null; };
        db.onversionchange = () => { db.close(); pending = null; };
        resolve(db);
      };
      request.onerror = () => reject(request.error);
      request.onblocked = () => { blocked = true; reject(new Error("Kotoba open කර ඇති වෙනත් tabs වසා නැවත උත්සාහ කරන්න.")); };
    });
    pending = opening.catch(error => { pending = null; throw error; });
  }
  return pending;
}
async function transaction(names, mode, action) {
  const db = await database();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(names, mode);
    let result;
    tx.oncomplete = () => resolve(typeof result === "function" ? result() : result);
    tx.onerror = () => reject(tx.error || new Error("Storage transaction failed."));
    tx.onabort = () => reject(tx.error || new DOMException("Storage transaction cancelled.", "AbortError"));
    try { result = action(tx); }
    catch (error) { tx.abort(); reject(error); }
  });
}
export const getAll = name => transaction(name, "readonly", tx => {
  const request = tx.objectStore(name).getAll();
  return () => request.result;
});
export const put = (name, value) => transaction(name, "readwrite", tx => tx.objectStore(name).put(value));
export const remove = (name, id) => transaction(name, "readwrite", tx => tx.objectStore(name).delete(id));
export function initialize() {
  return transaction(["entries", "meta"], "readwrite", tx => {
    const meta = tx.objectStore("meta"), req = meta.get("seeded");
    req.onsuccess = () => {
      if (!req.result) {
        for (const entry of seed) tx.objectStore("entries").put(entry);
        meta.put({ id: "seeded" });
      }
      const imported = meta.get("word-lists-1-6-kawase-v1");
      imported.onsuccess = () => {
        if (imported.result) return;
        const entries = tx.objectStore("entries");
        const current = entries.getAll();
        current.onsuccess = () => {
          for (const entry of bookAdditions(current.result)) entries.put(entry);
          meta.put({ id: "word-lists-1-6-kawase-v1" });
        };
      };
      const grammarImported = meta.get("grammar-n2-v1");
      grammarImported.onsuccess = () => {
        if (grammarImported.result) return;
        const entries = tx.objectStore("entries");
        const current = entries.getAll();
        current.onsuccess = () => {
          for (const entry of grammarAdditions(current.result)) entries.put(entry);
          meta.put({ id: "grammar-n2-v1" });
        };
      };
    };
  });
}
export function mergeBackup(entries, docs, study = []) {
  return transaction(["entries", "docs", "meta"], "readwrite", tx => {
    for (const x of entries) tx.objectStore("entries").put(x);
    for (const x of docs) tx.objectStore("docs").put(x);
    for (const x of study) tx.objectStore("meta").put(x);
  });
}
// One transaction prevents a backup mixing records from different save moments.
export function collectionSnapshot() {
  return transaction(["entries", "docs", "meta"], "readonly", tx => {
    const e = tx.objectStore("entries").getAll(), d = tx.objectStore("docs").getAll(), m = tx.objectStore("meta").getAll();
    return () => ({ entries: e.result, docs: d.result, study: m.result.filter(r => ["review", "quiz", "kanji-note"].includes(r.kind)) });
  });
}
