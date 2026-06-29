import { useEffect, useRef } from 'react';
import './modals.css';

export default function Modal({ onClose, children, width = 420 }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll(
          'input, textarea, select, button, [href], [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault(); last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault(); first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);

    // The app's content pane (not <body>) is what actually scrolls — lock that while open.
    const scrollEl = document.querySelector('.app-content');
    const prevOverflow = scrollEl?.style.overflow;
    if (scrollEl) scrollEl.style.overflow = 'hidden';

    // Focus the first input/textarea inside the dialog (skips the close button),
    // falling back to the dialog itself if there isn't one.
    const focusable = dialogRef.current?.querySelector('input, textarea, select');
    (focusable || dialogRef.current)?.focus();

    return () => {
      document.removeEventListener('keydown', onKey);
      if (scrollEl) scrollEl.style.overflow = prevOverflow || '';
    };
  }, [onClose]);

  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div
        className="modal-dialog"
        style={{ maxWidth: width }}
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
        ref={dialogRef}
      >
        <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
        {children}
      </div>
    </div>
  );
}
