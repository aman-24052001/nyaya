import { useNavigate } from 'react-router-dom';
import TopBar from '../components/shell/TopBar';
import StatusBadge from '../components/common/StatusBadge';
import SignedOutPrompt from '../components/common/SignedOutPrompt';
import { usePanel } from '../context/PanelContext';
import { useAuth } from '../context/AuthContext';
import { DOMAINS, chatPresetIntents } from '../data/mockData';
import { useDocs } from '../context/DocsContext';
import './pages.css';

export default function Dashboard() {
  const navigate = useNavigate();
  const { openDocument } = usePanel();
  const { user, isAuthed } = useAuth();
  const { allDocs, userDocs } = useDocs();
  const visibleDocs = isAuthed ? allDocs : userDocs;
  const recent = visibleDocs.slice(0, 3);

  return (
    <>
      <TopBar
        eyebrow="§ Dashboard"
        title={user ? `Welcome back, ${user.name}` : 'Welcome to Nyaya'}
      />
      <div className="page-body">

        <section className="quick-start">
          <h2 className="section-h2">What's the matter today?</h2>
          <div className="intent-grid">
            {chatPresetIntents.map(intent => (
              <button
                key={intent.id}
                className="intent-card"
                onClick={() => navigate('/chat', { state: { presetIntent: intent.label } })}
              >
                {intent.label}
              </button>
            ))}
          </div>
          <button className="intent-other" onClick={() => navigate('/chat')}>
            Describe something else →
          </button>
        </section>

        <section className="recent-section">
          <div className="section-row">
            <h2 className="section-h2">Recent matters</h2>
            {(isAuthed || recent.length > 0) && <button className="section-link" onClick={() => navigate('/documents')}>View all</button>}
          </div>

          {(isAuthed || recent.length > 0) ? (
            <div className="doc-list">
              {recent.map(doc => {
                const domain = DOMAINS.find(d => d.id === doc.domain);
                return (
                  <button key={doc.id} className="doc-row" onClick={() => openDocument(doc.id)}>
                    <div className="doc-row-main">
                      <div className="doc-row-title">{doc.title}</div>
                      <div className="doc-row-sub">{domain?.label} · {doc.id}</div>
                    </div>
                    <StatusBadge status={doc.status} />
                  </button>
                );
              })}
            </div>
          ) : (
            <SignedOutPrompt message="Sign in to see your matters and drafted documents." />
          )}
        </section>
      </div>
    </>
  );
}
