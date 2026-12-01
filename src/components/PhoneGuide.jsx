import { useState } from "react";
export function PhoneGuide({ onBackup }) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  async function protect() {
    setBusy(true);
    try {
      if (!navigator.storage?.persist) {
        setStatus("මෙම browser එකෙන් storage protection ඉල්ලන්න බැහැ. Backup එකක් තබාගන්න.");
        return;
      }
      const granted = await navigator.storage.persist();
      setStatus(granted ? "Browser storage protection ලැබුණා. Browser data මකා දැමීමෙන් දත්ත තවමත් නැති විය හැක. Backup එකක් තබාගන්න." : "Browser එක storage protection ලබා දුන්නේ නැහැ. Backup එකක් තබාගන්න.");
    } catch {
      setStatus("Storage protection පරීක්ෂා කරන්න බැරි වුණා. Backup එකක් තබාගන්න.");
    } finally { setBusy(false); }
  }
  return <details className="phone-guide">
    <summary>මගේ phone එකේ Kotoba · භාවිත කරන විදිහ</summary>
    <p>ඔබ එකතු කරන PDF, images, වචන සහ study progress මේ browser එකේම save වෙනවා. Cloud sync හෝ paid API නැහැ.</p>
    <ol>
      <li>App link එක හැමදාම එකම browser එකෙන් open කරන්න. Private / Incognito mode භාවිත කරන්න එපා.</li>
      <li>iPhone එකේ browser Share menu එකෙන් Add to Home Screen තෝරන්න. එය නැත්නම් Safari එකෙන් link එක open කරන්න.</li>
      <li>Files app එකෙන් PDF / images තෝරා Add documents භාවිත කරන්න.</li>
      <li>Backup export කර Files app එකේ තබාගන්න. Home Screen එකෙන් අලුතින් භාවිත කරද්දී පැරණි දත්ත නොපෙනේ නම් backup එක import කරන්න.</li>
    </ol>
    <div className="phone-guide-actions"><button className="secondary" onClick={onBackup}>Backup ගන්න / Restore</button><button className="secondary" onClick={protect} disabled={busy}>{busy ? "පරීක්ෂා කරනවා…" : "Storage protection ඉල්ලන්න"}</button></div>
    <p role="status">{status}</p>
    <small>Browser data clear කිරීම හෝ app/browser ඉවත් කිරීමෙන් දත්ත නැති විය හැක. App එක load කිරීමට සහ සමහර OCR resources සඳහා internet අවශ්‍යයි.</small>
  </details>;
}
