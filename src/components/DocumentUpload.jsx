import { useEffect, useRef, useState } from "react";
import { checkAbort } from "../services/ocr.js";
import { indexFile } from "../services/documents.js";
import { friendlyError } from "../services/errors.js";
import { NativeFilePicker } from "./NativeFilePicker.jsx";
import { Icon } from "./Icons.jsx";
export function DocumentUpload({ onSave }) {
  const input = useRef(), locked = useRef(false), controller = useRef();
  const [ocr, setOcr] = useState(true), [language, setLanguage] = useState("jpn+sin+eng");
  const [busy, setBusy] = useState(false), [message, setMessage] = useState(""), [dragging, setDragging] = useState(false), [feedback, setFeedback] = useState([]);
  useEffect(() => () => controller.current?.abort(), []);
  async function upload(files) {
    if (locked.current || !files.length) return;
    locked.current = true;
    setBusy(true);
    controller.current = new AbortController();
    setFeedback([]);
    try {
      for (let i = 0; i < files.length; i++) {
        if (controller.current.signal.aborted) break;
        const f = files[i];
        try {
          setMessage(`${i + 1} / ${files.length} · Reading ${f.name}…`);
          const d = await indexFile(
            f,
            (p) => setMessage(`${i + 1} / ${files.length} · ${p}`),
            { ocr, language, signal: controller.current.signal }
          );
          checkAbort(controller.current.signal);
          setMessage(`${i + 1} / ${files.length} · Saving ${f.name}…`);
          await onSave(d);
          setFeedback((items) => [
            ...items,
            {
              name: f.name,
              type: d.status === "ready" && !d.error ? "success" : "warning",
              text: d.error ? (d.status === "ready" ? "Saved · සමහර පිටු කියවාගත නොහැකි විය. Details තුළ නැවත scan කරන්න. " : "Saved · ") + d.error : d.status === "ready" ? "Ready to search" : "Text හමු නොවීය. Details තුළින් search text එකතු කරන්න."
            }
          ]);
        } catch (e) {
          if (e.name === "AbortError") {
            setFeedback((items) => [...items, { name: f.name, type: "warning", text: "Scan cancelled. මේ file එක සුරැකී නැහැ." }]);
            break;
          }
          setFeedback((items) => [
            ...items,
            { name: f.name, type: "failure", text: friendlyError(e) }
          ]);
        }
      }
    } finally {
      locked.current = false;
      setBusy(false);
      setMessage("");
      if (input.current) input.current.value = "";
    }
  }
  return <section>
      <div className="ocr-options"><label className="study-checkbox"><input type="checkbox" checked={ocr} disabled={busy} onChange={(e) => setOcr(e.target.checked)} /> Read scans & images with free OCR</label><label>Scan languages<select disabled={busy || !ocr} value={language} onChange={(e) => setLanguage(e.target.value)}><option value="jpn+sin+eng">Japanese + Sinhala + English</option><option value="jpn+eng">Japanese + English</option><option value="sin+eng">Sinhala + English</option><option value="eng">English</option></select></label></div>
      <div
    className={"upload " + (dragging ? "dragging" : "")}
    onDragOver={(e) => {
      e.preventDefault();
      setDragging(true);
    }}
    onDragLeave={() => setDragging(false)}
    onDrop={(e) => {
      e.preventDefault();
      setDragging(false);
      upload(Array.from(e.dataTransfer.files));
    }}
  >
        <div className="upload-glyph">
          <Icon name="file" size={25} />
        </div>
        <strong>Bring your study notes along.</strong>
        <p>Drop a PDF, Word document or image here · 20 MB per file</p>
        <NativeFilePicker
    label="ගොනු තෝරන්න · PDF / Word / Images"
    ariaLabel="Choose documents"
    inputRef={input}
    multiple
    disabled={busy}
    accept=".pdf,.docx,.txt,.md,.csv,image/*,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
    onFiles={upload}
    hint="Phone එකේ Files හෝ Photo Library තෝරන්න. උපරිම 20 MB per file."
  />
        {busy && <button type="button" onClick={() => controller.current?.abort()}>Cancel scan</button>}
        <div role="status" aria-live="polite">
          {busy && <p className="upload-progress">
              <span className="spinner" />
              {message}
            </p>}
          {feedback.length > 0 && <ul className="upload-feedback">
              {feedback.map((item, i) => <li key={i} className={item.type}>
                  <b>{item.name}</b> · {item.text}
                </li>)}
            </ul>}
        </div>
      </div>
      <p className="notice">
        PDF / DOCX සහ images තුළ අන්තර්ගතය සොයන්න. OCR මේ browser එකේම ක්‍රියා කරයි; දිගු scans සඳහා කාලයක් ගත විය හැක. OCR text පරීක්ෂා කරන්න. පරණ .doc ගොනු .docx ලෙස save කරන්න.
      </p>
    </section>;
}
