import { useEffect } from 'react';
import './panels.css';

export default function SidePanel({ open, onClose, children, width = 480 }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && open) onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <>
      <div
        className={`panel-backdrop${open ? ' open' : ''}`}
        onMouseDown={onClose}
        aria-hidden={!open}
      />
      <aside
        className={`side-panel${open ? ' open' : ''}`}
        style={{ width }}
        role="dialog"
        aria-modal="true"
      >
        <button className="panel-close" onClick={onClose} aria-label="Close panel">×</button>
        <div className="panel-body scroll-region">
          {children}
        </div>
      </aside>
    </>
  );
}
