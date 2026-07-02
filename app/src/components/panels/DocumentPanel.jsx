import { useNavigate } from 'react-router-dom';
import SidePanel from './SidePanel';
import { usePanel } from '../../context/PanelContext';
import { DOMAINS, STATUS } from '../../data/mockData';
import { useDocs } from '../../context/DocsContext';
import StatusBadge from '../common/StatusBadge';
import './panels.css';

export default function DocumentPanel() {
  const { openDocId, closePanel } = usePanel();
  const navigate = useNavigate();
  const { getDoc } = useDocs();
  const doc = openDocId ? getDoc(openDocId) : null;
  const domain = doc && DOMAINS.find(d => d.id === doc.domain);

  const handleContinueEditing = () => {
    closePanel();
    navigate('/drafting', { state: { domain: doc.domain, documentId: doc.id } });
  };

  return (
    <SidePanel open={!!openDocId} onClose={closePanel}>
      {doc && (
        <>
          <div className="panel-eyebrow">§ {domain?.label} · {doc.id}</div>
          <h2 className="panel-title">{doc.title}</h2>
          <div className="panel-meta-row">
            <StatusBadge status={doc.status} />
            <span className="panel-meta-date">
              Updated {new Date(doc.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
          </div>

          <div className="panel-doc-card">
            <div className="panel-doc-head">
              <div>TO,<br/>{doc.recipient}</div>
              <div className="panel-doc-ref">REF: {doc.id}</div>
            </div>
            <div className="panel-doc-title">Legal Notice</div>
            {doc.body.map((line, i) => (
              <p key={i} className="panel-doc-line">{line}</p>
            ))}
          </div>

          <div className="panel-actions">
            {doc.status !== STATUS.SENT && doc.status !== STATUS.RESOLVED && (
              <button className="panel-btn-primary" onClick={handleContinueEditing}>Continue editing</button>
            )}
            <button className="panel-btn-ghost" onClick={() => window.print()}>Download PDF</button>
          </div>

          <p className="panel-disclaimer">
            This document is a draft prepared for your review. Nyaya is not a licensed advocate; verify details before sending.
          </p>
        </>
      )}
    </SidePanel>
  );
}
