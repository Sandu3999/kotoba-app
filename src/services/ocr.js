import { createWorker } from "tesseract.js";
const asset = (name) => new URL("vendor/ocr/" + name, new URL(import.meta.env?.BASE_URL || "./", document.baseURI)).href;
const cancelled = () => new DOMException("Scanning cancelled.", "AbortError");
export function checkAbort(signal) {
  if (signal?.aborted) throw cancelled();
}
export async function createScanner({ language = "jpn+sin+eng", signal, onProgress = () => {
} } = {}) {
  checkAbort(signal);
  let worker, closed = false, rejectStop, rejectFailure;
  const stop = new Promise((_, reject) => {
    rejectStop = reject;
  });
  const failure = new Promise((_, reject) => {
    rejectFailure = reject;
  });
  stop.catch(() => {});
  failure.catch(() => {});
  const abort = () => {
    rejectStop(cancelled());
    worker?.terminate().catch(() => {
    });
  };
  signal?.addEventListener("abort", abort, { once: true });
  async function close() {
    closed = true;
    signal?.removeEventListener("abort", abort);
    if (worker) await worker.terminate().catch(() => {
    });
  }
  async function timed(promise, message) {
    let timer;
    try {
      return await Promise.race([promise, stop, failure, new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(message)), 120000);
      })]);
    } finally { clearTimeout(timer); }
  }
  const starting = createWorker(language, 1, {
    workerPath: asset("worker.min.js"),
    corePath: asset(""),
    langPath: asset("languages"),
    gzip: true,
    errorHandler: (error) => rejectFailure(new Error(String(error))),
    logger: (m) => {
      if (!closed && !signal?.aborted && m.status)
        onProgress(`OCR · ${m.status}${Number.isFinite(m.progress) ? " " + Math.round(m.progress * 100) + "%" : ""}`);
    }
  });
  starting.then((result) => {
    if (closed) result.terminate().catch(() => {
    });
    else worker = result;
  }, () => {
  });
  try {
    worker = await timed(starting, "OCR reader load කාලය ඉක්මවුණා. භාෂා ගණන අඩු කර නැවත උත්සාහ කරන්න.");
    checkAbort(signal);
    return {
      async read(canvas) {
        checkAbort(signal);
        try {
          const { data } = await timed(worker.recognize(canvas), "OCR scan කාලය ඉක්මවුණා. වඩා කුඩා image එකක් හෝ භාෂා අඩුවෙන් තෝරන්න.");
          checkAbort(signal);
          return data.text.trim();
        } catch (error) {
          await close();
          checkAbort(signal);
          throw error;
        }
      },
      close
    };
  } catch (error) {
    await close();
    checkAbort(signal);
    throw new Error("OCR reader load failed. Please retry. " + (error.message || error));
  }
}
export async function imageCanvas(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 2400 / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}
