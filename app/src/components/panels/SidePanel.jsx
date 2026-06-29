import { useEffect, useRef } from 'react';
import './panels.css';

export default function SidePanel({ open, onClose, children, width = 480 }) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    const onKey = (e) => {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key === 'Tab' && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll(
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

    const scrollEl = document.querySelector('.app-content');
    const prevOverflow = scrollEl?.style.overflow;
    if (scrollEl) scrollEl.style.overflow = 'hidden';

    // Focus the close button so keyboard users land inside the panel immediately.
    panelRef.current?.querySelector('.panel-close')?.focus();

    return () => {
      document.removeEventListener('keydown', onKey);
      if (scrollEl) scrollEl.style.overflow = prevOverflow || '';
    };
  }, [open, onClose]);

  return (
    <>
      <div
        className={`panel-backdrop${open ? ' open' : ''}`}
        onMouseDown={onClose}
        aria-hidden={!open}
      />
      <aside
        ref={panelRef}
        className={`side-panel${open ? ' open' : ''}`}
        style={{ width }}
        role="dialog"
        aria-modal="true"
        aria-hidden={!open}
      >
        <button className="panel-close" onClick={onClose} aria-label="Close panel">×</button>
        <div className="panel-body scroll-region">
          {children}
        </div>
      </aside>
    </>
  );
}
