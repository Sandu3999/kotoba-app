/** Translate browser exceptions into actionable messages without hiding their cause. */
export function friendlyError(error) {
  const name = error?.name || "",
    message = String(error?.message || error || "");
  if (name === "QuotaExceededError" || /quota/i.test(message))
    return "Storage පිරී ඇත. Backup එකක් ගෙන අවශ්‍ය නැති documents ඉවත් කරන්න.";
  if (name === "NotAllowedError" || name === "SecurityError")
    return "Browser storage අවසර නැහැ. සාමාන්‍ය browser window එකකින් නැවත විවෘත කරන්න.";
  if (/password|PasswordException/i.test(name + " " + message))
    return "මෙම PDF එක password එකකින් ආරක්ෂා කර ඇත. Password ඉවත් කළ copy එකක් upload කරන්න.";
  if (/InvalidPDF|Invalid PDF|Invalid parameter/i.test(name + " " + message))
    return "PDF ගොනුව කියවිය නොහැක. එය වෙනත් PDF reader එකකින් විවෘත කර නැවත save කරන්න.";
  if (
    /Failed to fetch|dynamically imported|Loading chunk|NetworkError/i.test(
      message,
    )
  )
    return "Document reader load නොවුණා. Connection එක බලලා නැවත උත්සාහ කරන්න.";
  return message || "ක්‍රියාව සම්පූර්ණ කළ නොහැක. නැවත උත්සාහ කරන්න.";
}
