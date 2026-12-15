import { useEffect, useRef } from 'react';

// Accessible dialog: Escape closes, focus is trapped inside and restored on close.
export default function Modal({ open, onClose, title, children }) {
  const box = useRef(null); const last = useRef(null);
  useEffect(() => {
    if (!open) return;
    last.current = document.activeElement;
    const sel = 'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';
    const focusables = () => [...box.current.querySelectorAll(sel)];
    setTimeout(() => (focusables()[0] || box.current).focus(), 0);
    const onKey = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose(); }
      if (e.key === 'Tab') { const f = focusables(); if (!f.length) return; const first = f[0], end = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); end.focus(); } else if (!e.shiftKey && document.activeElement === end) { e.preventDefault(); first.focus(); } }
    };
    document.addEventListener('keydown', onKey); document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; last.current?.focus?.(); };
  }, [open]); // eslint-disable-line
  if (!open) return null;
  return (
    <div className="modal is-open" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal__box" role="dialog" aria-modal="true" aria-label={title} ref={box} tabIndex={-1}>
        <button className="modal__close link-btn" aria-label="Close dialog" onClick={onClose}>✕</button>
        <h2>{title}</h2>{children}
      </div>
    </div>
  );
}
