import { useRef, useState } from "react";
import { Modal } from "./Modal.jsx";
import { uid } from "../services/storage.js";
export function EntryEditor({ entry, defaultType, initialValues={}, onSave, onClose }) {
  const locked = useRef(false);
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    if (locked.current) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    for (const k in values) values[k] = values[k].trim();
    if (!values.jp || !values.meaning) {
      setError("වචනය සහ සිංහල තේරුම ඇතුළත් කරන්න.");
      return;
    }
    locked.current = true;
    setBusy(true);
    try {
      await onSave({
        ...entry,
        ...values,
        ...(entry?.exampleReading && values.example !== entry.example ? {exampleReading:""} : {}),
        id: entry?.id || uid(),
        custom: entry ? entry.custom : true,
        created: entry?.created ?? Date.now(),
      });
      onClose();
    } catch (e) {
      setError(e.message || "Save failed.");
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }
  return (
    <Modal
      title={entry ? "Edit entry" : "Add to your dictionary"}
      onClose={onClose}
      busy={busy}
    >
      <form onSubmit={submit}>
        <label htmlFor="entry-type">Entry type</label>
        <select
          id="entry-type"
          name="type"
          defaultValue={entry?.type || defaultType || "word"}
        >
          <option value="word">Vocabulary · වචනය</option>
          <option value="grammar">Grammar · ව්‍යාකරණ</option>
        </select>
        {[
          ["jp", "Japanese word / grammar *", true],
          ["reading", "Reading · කියවීම"],
          ["meaning", "සිංහල තේරුම *", true],
          ["explain", "කෙටි පැහැදිලි කිරීම", false, true],
          ["example", "Japanese example"],
          ["translation", "උදාහරණයේ සිංහල තේරුම"],
        ].map(([key, label, required, area]) => (
          <div key={key}>
            <label htmlFor={"entry-" + key}>{label}</label>
            {area ? (
              <textarea
                id={"entry-" + key}
                name={key}
                defaultValue={entry?.[key] || initialValues[key] || ""}
              />
            ) : (
              <input
                id={"entry-" + key}
                name={key}
                required={!!required}
                defaultValue={entry?.[key] || initialValues[key] || ""}
                maxLength={key === "jp" ? 160 : 2000}
              />
            )}
          </div>
        ))}
        {error && <p role="alert">{error}</p>}
        <div className="actions">
          <button type="button" disabled={busy} onClick={onClose}>
            Cancel
          </button>
          <button className="primary" disabled={busy}>
            {busy ? "Saving…" : "Save entry"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
