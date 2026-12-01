import { useEffect, useRef, useState } from "react";
import { Modal } from "./Modal.jsx";
import { JapaneseText } from "./WordLookup.jsx";
import { checkAbort } from "../services/ocr.js";
import { extractDocument, openDocument, preserveReadableSections } from "../services/documents.js";
export function DocumentDetails({ doc, section, query, onSave, onClose }) {
  const [meaning, setMeaning] = useState(doc.meaning || ""),
    [explain, setExplain] = useState(doc.explain || ""),
    [manualText, setManual] = useState(doc.manualText || ""),
    [status, setStatus] = useState(""),
    [busy, setBusy] = useState(false);
  const selected = useRef(), controller=useRef();
  const locked = useRef(false);
  const [language,setLanguage]=useState("jpn+sin+eng");
  useEffect(()=>()=>controller.current?.abort(),[]);
  useEffect(() => {
    selected.current?.scrollIntoView({ block: "nearest" });
  }, []);
  async function save(e) {
    e.preventDefault();
    if (locked.current) return;
    locked.current = true;
    setBusy(true);
    try {
      await onSave({
        ...doc,
        meaning: meaning.trim(),
        explain: explain.trim(),
        manualText: manualText.trim(),
      });
      setStatus("Document details saved ✓");
    } catch (error) {
      setStatus(error.message);
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }
  async function reindex(forceOCR=false) {
    if (locked.current) return;
    controller.current=new AbortController();
    locked.current = true;
    setBusy(true);
    try {
      const extracted = preserveReadableSections(await extractDocument(
        new File([doc.blob], doc.name, { type: doc.mime }),
        setStatus,
        {ocr:true,forceOCR,language,signal:controller.current.signal},
      ), doc.sections);
      checkAbort(controller.current.signal);
      await onSave({
        ...doc,
        ...extracted,
        error: extracted.error || null,
        meaning,
        explain,
        manualText,
      });
      setStatus(
        extracted.error || (extracted.status === "ready"
          ? "Search index updated ✓"
          : "Text හමු නොවීය. Search text අතින් එකතු කරන්න."),
      );
    } catch (e) {
      setStatus(e.name === "AbortError" ? "Scan අවලංගු කළා. කලින් තිබූ text වෙනස් කළේ නැහැ." : e.message);
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }
  return (
    <Modal title={doc.name} onClose={onClose} wide busy={busy}>
      <p>
        {doc.format || doc.mime || "Document"} · {(doc.size / 1024).toFixed(1)}{" "}
        KB · {doc.sections?.length || 0} sections
      </p>
      <div className="doc-actions">
        <button onClick={() => openDocument(doc)}>Open original ↗</button>
        <button onClick={() => openDocument(doc, true)}>↓ Download</button>
        <button disabled={busy} onClick={()=>reindex(false)}>
          ↻ Read / reindex text
        </button>
      </div>
      <div className="ocr-options"><label>Scan languages<select disabled={busy} value={language} onChange={e=>setLanguage(e.target.value)}><option value="jpn+sin+eng">Japanese + Sinhala + English</option><option value="jpn+eng">Japanese + English</option><option value="sin+eng">Sinhala + English</option><option value="eng">English</option></select></label>{(doc.format==='PDF'||doc.mime?.startsWith('image/'))&&<button disabled={busy} onClick={()=>reindex(true)}>Scan with OCR</button>}{busy&&<button type="button" onClick={()=>controller.current?.abort()}>Cancel scan</button>}</div>
      <p className="notice">Japanese වචනයක් touch කර dictionary තේරුම බලන්න. OCR වල වැරදි තිබිය හැක; search text අතින් නිවැරදි කළ හැක.</p>
      <p className="notice" role="status">
        {status ||
          doc.error ||
          (!doc.sections?.some((s) => s.text)
            ? "Text හමු නොවීය. Search text අතින් එකතු කරන්න."
            : "")}
      </p>
      <form onSubmit={save}>
        <label htmlFor="doc-meaning">සිංහල තේරුම / document summary</label>
        <input
          id="doc-meaning"
          disabled={busy}
          value={meaning}
          onChange={(e) => setMeaning(e.target.value)}
        />
        <label htmlFor="doc-explain">කෙටි පැහැදිලි කිරීම / notes</label>
        <textarea
          id="doc-explain"
          disabled={busy}
          value={explain}
          onChange={(e) => setExplain(e.target.value)}
        />
        <label htmlFor="doc-manual">අතින් එකතු කරන search text</label>
        <textarea
          id="doc-manual"
          disabled={busy}
          value={manualText}
          onChange={(e) => setManual(e.target.value)}
        />
        <div className="actions">
          <button className="primary" disabled={busy}>
            Save details
          </button>
        </div>
      </form>
      <h3>Document content</h3>
      <div id="docText">
        {doc.sections?.some((s) => s.text) ? (
          doc.sections
            .filter((s) => s.text)
            .map((s, i) => (
              <section
                className="doc-section"
                key={i}
                ref={s.label === section?.label ? selected : undefined}
              >
                <h4>{s.label}</h4>
                <div>
                  <JapaneseText text={s.text} />
                </div>
              </section>
            ))
        ) : (
          <p>Extracted text නැහැ.</p>
        )}
      </div>
    </Modal>
  );
}
