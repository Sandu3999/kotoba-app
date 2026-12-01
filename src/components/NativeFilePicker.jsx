import { useId } from "react";
export function NativeFilePicker({ label, accept, multiple = false, disabled = false, onFiles, inputRef, hint, ariaLabel }) {
  const id = useId(), hintId = id + "-hint";
  return <div className="native-file-picker"><label htmlFor={id}>{label}</label><input id={id} ref={inputRef} type="file" accept={accept} multiple={multiple} disabled={disabled} aria-label={ariaLabel || label} aria-describedby={hint ? hintId : void 0} onChange={(e) => {
    const files = Array.from(e.currentTarget.files || []);
    if (files.length) onFiles(files);
  }} />{hint && <p id={hintId}>{hint}</p>}</div>;
}
