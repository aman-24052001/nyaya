import SidePanel from './SidePanel';
import { usePanel } from '../../context/PanelContext';
import { mockDocuments, DOMAINS, STATUS } from '../../data/mockData';
import StatusBadge from '../common/StatusBadge';
import './panels.css';

export default function DocumentPanel() {
  const { openDocId, closePanel } = usePanel();
  const doc = mockDocuments.find(d => d.id === openDocId);
  const domain = doc && DOMAINS.find(d => d.id === doc.domain);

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
              <button className="panel-btn-primary">Continue editing</button>
            )}
            {doc.status === STATUS.DRAFT && (
              <button className="panel-btn-ghost">Review &amp; send</button>
            )}
            <button className="panel-btn-ghost">Download PDF</button>
          </div>

          <p className="panel-disclaimer">
            This document is a draft prepared for your review. Nyaya is not a licensed advocate; verify details before sending.
          </p>
        </>
      )}
    </SidePanel>
  );
}
