import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TopBar from '../components/shell/TopBar';
import StatusBadge from '../components/common/StatusBadge';
import SignedOutPrompt from '../components/common/SignedOutPrompt';
import { usePanel } from '../context/PanelContext';
import { useAuth } from '../context/AuthContext';
import { DOMAINS, STATUS } from '../data/mockData';
import { useDocs } from '../context/DocsContext';
import './pages.css';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: STATUS.DRAFT, label: 'Drafts' },
  { id: STATUS.REVIEW, label: 'In review' },
  { id: STATUS.SENT, label: 'Sent' },
  { id: STATUS.RESOLVED, label: 'Resolved' },
];

export default function MyDocuments() {
  const navigate = useNavigate();
  const { openDocument } = usePanel();
  const { isAuthed } = useAuth();
  const [filter, setFilter] = useState('all');
  const { allDocs, userDocs } = useDocs();

  const visible = isAuthed ? allDocs : userDocs;
  const docs = filter === 'all' ? visible : visible.filter(d => d.status === filter);

  return (
    <>
      <TopBar
        eyebrow="§ Case File"
        title="My Documents"
        action={isAuthed && <button className="topbar-cta" onClick={() => navigate('/chat')}>+ New matter</button>}
      />
      <div className="page-body">
        {!isAuthed && visible.length === 0 ? (
          <SignedOutPrompt message="Sign in to see your drafted and sent documents." />
        ) : (
          <>
            <div className="filter-row">
              {FILTERS.map(f => (
                <button
                  key={f.id}
                  className={`filter-chip${filter === f.id ? ' active' : ''}`}
                  onClick={() => setFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {docs.length === 0 ? (
              <div className="empty-state">
                <p>No documents in this category yet.</p>
                <button className="intent-other" onClick={() => navigate('/chat')}>Start a new matter →</button>
              </div>
            ) : (
              <div className="docket-table">
                <div className="docket-table-head">
                  <span>Document</span>
                  <span>Domain</span>
                  <span>Updated</span>
                  <span>Status</span>
                </div>
                {docs.map(doc => {
                  const domain = DOMAINS.find(d => d.id === doc.domain);
                  return (
                    <button key={doc.id} className="docket-table-row" onClick={() => openDocument(doc.id)}>
                      <span className="docket-table-title">
                        {doc.title}
                        <span className="docket-table-id">{doc.id}</span>
                      </span>
                      <span className="docket-table-domain">{domain?.label}</span>
                      <span className="docket-table-date">
                        {new Date(doc.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </span>
                      <StatusBadge status={doc.status} />
                    </button>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
