import { useLayoutEffect, useRef, useId } from "react";
export function Modal({ title, onClose, children, wide = false, busy = false }) {
  const ref = useRef();
  const titleId = useId();
  useLayoutEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={e => { e.preventDefault(); if (!busy) onClose(); }}
      style={wide ? { width: wide === "poster" ? 1200 : 800 } : undefined}
    >
      <div className="dialoghead">
        <h2 id={titleId} className="modal-title">
          {title}
        </h2>
        <button
          className="dialog-close"
          disabled={busy}
          onClick={onClose}
          aria-label="Close dialog"
        >
          ✕
        </button>
      </div>
      {children}
    </dialog>
  );
}
