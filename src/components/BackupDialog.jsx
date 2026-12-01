import { useRef, useState } from "react";
import { NativeFilePicker } from "./NativeFilePicker.jsx";
import { Modal } from "./Modal.jsx";
import { prepareBackup, downloadBackup, importBackup } from "../services/backup.js";
export function BackupDialog({ onRefresh, onClose }) {
  const input = useRef(), locked = useRef(false);
  const [status, setStatus] = useState(""), [busy, setBusy] = useState(false), [file, setFile] = useState(null);
  async function run(action, success) {
    if (locked.current) return;
    locked.current = true; setBusy(true); setStatus("");
    try { await action(); setStatus(success); }
    catch (e) { setStatus(e.message || "Backup failed."); }
    finally { locked.current = false; setBusy(false); }
  }
  function canShare() {
    try { return !!file && !!navigator.share && !!navigator.canShare?.({ files: [file] }); }
    catch { return false; }
  }
  async function share() {
    if (locked.current) return;
    locked.current = true; setBusy(true);
    try { await navigator.share({ files: [file], title: "Kotoba backup" }); setStatus("Share sheet සම්පූර්ණයි. Files තුළ backup එක තිබෙනවාද බලන්න."); }
    catch (e) { setStatus(e.name === "AbortError" ? "Save/share අවලංගු කළා. නැවත උත්සාහ කළ හැක." : "Share කළ නොහැක. Download backup භාවිත කරන්න."); }
    finally { locked.current = false; setBusy(false); }
  }
  return <Modal title="Backup & restore" onClose={onClose} busy={busy}>
    <p>වචන, grammar, favourites, study progress, kanji notes සහ original documents JSON backup එකකට ඇතුළත් වේ. Phone එකේ Files app එකේ තබාගන්න.</p>
    <div className="backup">
      <button disabled={busy} onClick={() => run(async () => { setFile(null); setFile(await prepareBackup()); }, "Backup සූදානම්. පහළ Download හෝ Save to Files ඔබන්න.")}>{busy ? "Please wait…" : "Prepare backup"}</button>
      {file && <div className="backup-ready"><p>{file.name} · {(file.size / 1024 / 1024).toFixed(1)} MB</p><button disabled={busy} onClick={() => { downloadBackup(file); setStatus("Download ආරම්භ කළා. Downloads / Files තුළ backup එක තිබෙනවාද බලන්න."); }}>Download backup</button>{canShare() && <button disabled={busy} onClick={share}>Save to Files / Share</button>}</div>}
    </div>
    <NativeFilePicker inputRef={input} label="Import backup · JSON ගොනුව තෝරන්න" ariaLabel="Import backup file" disabled={busy} accept=".json,application/json" onFiles={files => run(async () => {
      try { await importBackup(files[0]); setFile(null); await onRefresh(); }
      finally { if (input.current) input.current.value = ""; }
    }, "Backup imported ✓")} hint="Kotoba JSON backup එක තෝරන්න. උපරිම 200 MB. එකම ID ඇති දත්ත යාවත්කාලීන වේ." />
    <p role="status" className="notice">{status}</p>
  </Modal>;
}
