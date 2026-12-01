import { uid } from "./storage.js";
import { friendlyError } from "./errors.js";
import {createScanner, imageCanvas, checkAbort} from "./ocr.js";
const asset = path => new URL(path,new URL(import.meta.env?.BASE_URL || "./",document.baseURI)).href;
let pdfModule;
async function pdfEngine() {
  if (!pdfModule) {
    pdfModule = await import(
      /* @vite-ignore */ asset("vendor/pdfjs/pdf.min.mjs")
    );
    pdfModule.GlobalWorkerOptions.workerSrc = asset("vendor/pdfjs/pdf.worker.min.mjs");
  }
  return pdfModule;
}
let zipPromise;
async function zipEngine() {
  if (window.JSZip) return window.JSZip;
  if (!zipPromise)
    zipPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = asset("vendor/jszip.min.js");
      script.onload = () => resolve(window.JSZip);
      script.onerror = () => {
        zipPromise = null;
        reject(new Error("Word reader load failed. Please retry."));
      };
      document.head.append(script);
    });
  return zipPromise;
}
export async function extractDocument(file, onProgress = () => {}, options = {}) {
  checkAbort(options.signal);
  const ext = file.name.split(".").pop().toLowerCase();
  if (ext === "pdf") {
    const lib = await pdfEngine();
    return extractPDF(file, lib, onProgress, options);
  }

  if (file.type.startsWith('image/') || ['png','jpg','jpeg','webp','bmp','gif'].includes(ext)){
    if(options.ocr===false)return {sections:[],status:'needs-text',format:'IMAGE'};
    const scanner=await createScanner({...options,onProgress});let canvas;
    try{canvas=await imageCanvas(file);const text=await scanner.read(canvas);return {sections:[{label:'Image text',text,ocr:true}],status:text?'ready':'needs-text',format:'IMAGE'}}finally{if(canvas)canvas.width=canvas.height=0;await scanner.close()}
  }
  if (ext === "docx") {
    const JSZip = await zipEngine();
    const zip = await JSZip.loadAsync(file);
    const entry = zip.file("word/document.xml");
    if (!entry) throw new Error("මෙය නිවැරදි DOCX ගොනුවක් නොවේ.");
    if (entry._data?.uncompressedSize > 30 * 1024 * 1024)
      throw new Error("DOCX text ප්‍රමාණය ඉතා විශාලයි.");
    const xml = new DOMParser().parseFromString(
      await entry.async("string"),
      "application/xml",
    );
    if (xml.querySelector("parsererror"))
      throw new Error("DOCX කියවීමට නොහැක.");
    const ns = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
    checkAbort(options.signal);
    const paragraphs = Array.from(xml.getElementsByTagNameNS(ns, "p"))
      .map((p) =>
        Array.from(p.getElementsByTagNameNS(ns, "t"))
          .map((x) => x.textContent)
          .join(""),
      )
      .filter((t) => t.trim());
    const sections = [];
    for (let i = 0; i < paragraphs.length; i += 8)
      sections.push({
        label: `Section ${sections.length + 1}`,
        text: paragraphs.slice(i, i + 8).join("\n\n"),
      });
    return {
      sections,
      status: sections.length ? "ready" : "needs-text",
      format: "DOCX",
    };
  }
  if (["txt", "md", "csv"].includes(ext) || file.type === "text/plain") {
    const text = await file.text();
    checkAbort(options.signal);
    const sections = [];
    for (let i = 0; i < text.length; i += 5000)
      sections.push({
        label: `Section ${sections.length + 1}`,
        text: text.slice(i, i + 5000),
      });
    return {
      sections,
      status: text.trim() ? "ready" : "needs-text",
      format: ext.toUpperCase(),
    };
  }
  return {
    sections: [],
    status: "needs-text",
    format: ext.toUpperCase() || "FILE",
  };
}

export const MAX_FILE_SIZE = 20 * 1024 * 1024;
export async function indexFile(file, onProgress, options={}) {
  if (!file?.name || file.size === 0) throw new Error("හිස් ගොනුවක් කියවිය නොහැක. වෙනත් file එකක් තෝරන්න.");
  if (file.size > MAX_FILE_SIZE) throw new Error(file.name + " · උපරිම 20 MB");
  let indexed;
  try {
    indexed = await extractDocument(file, onProgress, options);
    checkAbort(options.signal);
  } catch (error) {
    if(options.signal?.aborted || error.name==="AbortError")throw new DOMException("Scanning cancelled.","AbortError");
    indexed = { sections: [], status: "error", error: friendlyError(error) };
  }
  checkAbort(options.signal);
  return {
    id: uid(),
    name: file.name,
    mime: file.type,
    size: file.size,
    created: Date.now(),
    blob: file,
    ...indexed,
  };
}
export function openDocument(doc, download = false) {
  const url = URL.createObjectURL(doc.blob);
  const a = document.createElement("a");
  a.href = url;
  a.rel = "noopener";
  a.target = "_blank";
  if (download || !/^(image\/(png|jpeg|webp|gif|bmp)|application\/pdf|text\/plain)$/.test(doc.blob.type || doc.mime))
    a.download = doc.name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

/** Read each page independently: an OCR failure must not discard readable PDF text. */
export async function extractPDF(file, lib, onProgress = () => {}, options = {}, makeScanner = createScanner) {
  checkAbort(options.signal);
  let pdf, scanner, scannerFailed, currentPage, task, password = false;
  const warnings = [];
  const abort = () => { void task?.destroy().catch(() => {}); };
  try {
    const data = new Uint8Array(await file.arrayBuffer());
    checkAbort(options.signal);
    task = lib.getDocument({ data, cMapUrl: asset("vendor/pdfjs/cmaps/"), cMapPacked: true, standardFontDataUrl: asset("vendor/pdfjs/standard_fonts/"), wasmUrl: asset("vendor/pdfjs/wasm/"), isEvalSupported: false });
    options.signal?.addEventListener("abort", abort, { once: true });
    task.onPassword = () => { password = true; abort(); };
    try { pdf = await task.promise; }
    catch (error) {
      checkAbort(options.signal);
      if (password) throw new Error("Password protected PDF. Please upload an unlocked copy.");
      throw error;
    }
    const sections = [];
    for (let n = 1; n <= pdf.numPages; n++) {
      currentPage = n; checkAbort(options.signal);
      onProgress(`Reading PDF · ${n} / ${pdf.numPages}`);
      let page;
      try { page = await pdf.getPage(n); }
      catch (error) {
        checkAbort(options.signal);
        const message = friendlyError(error);
        warnings.push(`Page ${n}: ${message}`);
        sections.push({ label: `Page ${n}`, page: n, text: "", ocr: false, error: message });
        continue;
      }
      let text = "", ocr = false, pageError = "";
      try {
        try {
          const content = await page.getTextContent();
          for (const item of content.items) if ("str" in item) text += item.str + (item.hasEOL ? "\n" : " ");
        } catch (error) { checkAbort(options.signal); pageError = friendlyError(error); }
        checkAbort(options.signal);
        if (options.ocr !== false && (options.forceOCR || text.trim().length < 20)) {
          let canvas;
          try {
            if (scannerFailed) throw scannerFailed;
            if (!scanner) {
              try { scanner = await makeScanner({ ...options, onProgress: p => onProgress(`Page ${currentPage} / ${pdf.numPages} · ${p}`) }); }
              catch (error) { scannerFailed = error; throw error; }
            }
            checkAbort(options.signal);
            const raw = page.getViewport({ scale: 1 }), scale = Math.min(3, 2200 / Math.max(raw.width, raw.height));
            const viewport = page.getViewport({ scale });
            canvas = document.createElement("canvas"); canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height);
            const rendering = page.render({ canvasContext: canvas.getContext("2d"), viewport });
            const stop = () => rendering.cancel(); options.signal?.addEventListener("abort", stop, { once: true });
            try {
              await rendering.promise; checkAbort(options.signal);
              const scanned = await scanner.read(canvas); checkAbort(options.signal);
              if (scanned.trim()) { text = scanned; ocr = true; pageError = ""; }
            } finally { options.signal?.removeEventListener("abort", stop); }
          } catch (error) {
            checkAbort(options.signal);
            if (error.name === "AbortError") throw error;
            pageError = friendlyError(error);
          } finally { if (canvas) canvas.width = canvas.height = 0; }
        }
        if (pageError) warnings.push(`Page ${n} · ${pageError}`);
        sections.push({ label: `Page ${n}`, page: n, text: text.trim(), ocr, ...(pageError ? { error: pageError } : {}) });
      } finally { page.cleanup(); }
    }
    checkAbort(options.signal);
    return { sections, status: sections.some(s => s.text) ? "ready" : "needs-text", format: "PDF", ...(warnings.length ? { error: warnings.join("\n") } : {}) };
  } finally {
    options.signal?.removeEventListener("abort", abort);
    try { if (scanner) await scanner.close(); }
    finally { if (task) await task.destroy().catch(() => {}); }
  }
}

// Reindexing an unchanged original must not erase a previously successful OCR page.
export function preserveReadableSections(extracted, previous = []) {
  const old = new Map(previous.map(s => [s.label, s]));
  let retained = false;
  const sections = extracted.sections.map(s => {
    const prior = old.get(s.label);
    if (!s.text?.trim() && prior?.text?.trim()) { retained = true; return { ...s, text: prior.text, ocr: prior.ocr }; }
    return s;
  });
  return { ...extracted, sections, status: sections.some(s => s.text?.trim()) ? "ready" : extracted.status,
    ...(retained ? { error: [extracted.error, "කියවීමට නොහැකි පිටුවල කලින් තිබූ text තබාගත්තා."].filter(Boolean).join(" · ") } : {}) };
}
