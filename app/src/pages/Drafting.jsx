import { useState, useEffect } from 'react';
import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import TopBar from '../components/shell/TopBar';
import { DOMAINS } from '../data/mockData';
import { useDocs } from '../context/DocsContext';
import './pages.css';

const STARTER_BODY = [
  'That the facts described give rise to a valid claim under the applicable statute.',
  'That reasonable opportunity has been or will be given to the opposite party to resolve this without escalation.',
];

export default function Drafting() {
  const location = useLocation();
  const navigate = useNavigate();
  const { saveDraft, getDoc } = useDocs();

  const domainId = location.state?.domain;
  const documentId = location.state?.documentId;
  const existingDoc = documentId ? getDoc(documentId) : null;

  const effectiveDomain = existingDoc?.domain || domainId;
  const domain = DOMAINS.find(d => d.id === effectiveDomain);

  const [docId, setDocId] = useState(existingDoc?.id || null);
  const [recipient, setRecipient] = useState(existingDoc?.recipient !== '—' ? (existingDoc?.recipient || '') : '');
  const [bodyLines, setBodyLines] = useState(existingDoc?.body?.length ? existingDoc.body : STARTER_BODY);
  const [refineInput, setRefineInput] = useState('');
  const [savedFlash, setSavedFlash] = useState(false);
  const [notes, setNotes] = useState(() => [{
    role: 'assistant',
    text: existingDoc
      ? `Resuming "${existingDoc.title}". Add or change details below — the document on the right updates as you go.`
      : `Drafting under the ${domain?.statute || 'applicable statute'}. Tell me the recipient's name, and any specific dates, amounts, or facts to include — I'll fold them into the notice on the right.`,
  }]);

  useEffect(() => {
    if (savedFlash) {
      const t = setTimeout(() => setSavedFlash(false), 2000);
      return () => clearTimeout(t);
    }
  }, [savedFlash]);

  // Direct navigation with no context: route through intake instead of guessing a domain.
  if (!effectiveDomain) return <Navigate to="/chat" replace />;

  const doSave = () => {
    const id = saveDraft({
      id: docId,
      title: existingDoc?.title || `${domain.label} — ${recipient || 'Draft'}`,
      domain: effectiveDomain,
      recipient,
      body: bodyLines,
    });
    setDocId(id);
    return id;
  };

  const handleSaveLater = () => {
    doSave();
    navigate('/documents');
  };

  const handleReviewSend = () => {
    doSave();
    navigate('/documents');
  };

  const handleRefine = () => {
    if (!refineInput.trim()) return;
    const text = refineInput.trim();
    setNotes(prev => [...prev, { role: 'user', text }]);

    if (!recipient && /^[A-Za-z .]{3,60}$/.test(text) && text.split(' ').length <= 6) {
      setRecipient(text);
      setNotes(prev => [...prev, { role: 'assistant', text: `Got it — addressed to ${text}. What happened, and when?` }]);
    } else {
      setBodyLines(prev => [...prev, `That ${text.charAt(0).toLowerCase()}${text.slice(1)}.`]);
      setNotes(prev => [...prev, { role: 'assistant', text: 'Added that to the draft. Anything else to include before we move to review?' }]);
    }
    setRefineInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleRefine(); }
  };

  return (
    <>
      <TopBar
        eyebrow={`§ Drafting · ${domain.label}`}
        title="Build your document"
        action={
          <button className="topbar-cta" onClick={handleSaveLater}>
            {savedFlash ? 'Saved ✓' : 'Save & review later'}
          </button>
        }
      />

      <div className="draft-workspace">
        <div className="draft-refine">
          <div className="draft-refine-thread scroll-region">
            {notes.map((n, i) => (
              <div key={i} className={`chat-bubble chat-${n.role}`}>{n.text}</div>
            ))}
          </div>
          <div className="chat-input-row">
            <textarea
              className="chat-input"
              placeholder="Add a detail, name, or date…"
              value={refineInput}
              onChange={(e) => setRefineInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={2}
            />
            <button className="chat-send" onClick={handleRefine}>Add</button>
          </div>
        </div>

        <div className="draft-preview">
          <div className="draft-doc-card">
            <div className="panel-doc-head">
              <div>TO,<br/>{recipient || <span className="draft-placeholder">recipient name</span>}</div>
              <div className="panel-doc-ref">REF: {docId || 'NYA-2026-DRAFT'}<br/>DATE: {new Date().toLocaleDateString('en-IN')}</div>
            </div>
            <div className="panel-doc-title">Legal Notice</div>
            {bodyLines.map((line, i) => (
              <p key={i} className="panel-doc-line">{line}</p>
            ))}
          </div>

          <div className="panel-actions">
            <button className="panel-btn-primary" onClick={handleReviewSend}>
              Review &amp; send
            </button>
            <button className="panel-btn-ghost" onClick={() => window.print()}>Download draft</button>
          </div>
          <p className="panel-disclaimer">
            Nothing is sent automatically. Review the full text before downloading or dispatching.
          </p>
        </div>
      </div>
    </>
  );
}
