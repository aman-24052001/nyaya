import { createContext, useContext, useState, useCallback } from 'react';
import { mockDocuments, STATUS } from '../data/mockData';

const DocsContext = createContext(null);
const SS_KEY = 'nyaya_user_docs';

function loadUserDocs() {
  try {
    return JSON.parse(sessionStorage.getItem(SS_KEY)) || [];
  } catch {
    return [];
  }
}

export function DocsProvider({ children }) {
  const [userDocs, setUserDocs] = useState(loadUserDocs);

  const persist = (docs) => {
    setUserDocs(docs);
    try { sessionStorage.setItem(SS_KEY, JSON.stringify(docs)); } catch { /* quota/priv mode */ }
  };

  const saveDraft = useCallback(({ id, title, domain, recipient, body }) => {
    const now = new Date().toISOString();
    const existing = loadUserDocs();
    const docId = id || `NYA-${new Date().getFullYear()}-${String(Math.floor(10000 + Math.random() * 89999))}`;
    const doc = {
      id: docId,
      title: title || 'Untitled draft',
      domain,
      status: STATUS.DRAFT,
      updatedAt: now,
      recipient: recipient || '—',
      summary: body?.[0] || '',
      body: body || [],
    };
    const next = [doc, ...existing.filter(d => d.id !== docId)];
    persist(next);
    return docId;
  }, []);

  // All docs = user-created (session) + seeded mocks; user docs win on id clash
  const allDocs = [
    ...userDocs,
    ...mockDocuments.filter(m => !userDocs.some(u => u.id === m.id)),
  ];

  const getDoc = useCallback(
    (id) => allDocs.find(d => d.id === id),
    [userDocs] // eslint-disable-line react-hooks/exhaustive-deps
  );

  return (
    <DocsContext.Provider value={{ allDocs, userDocs, saveDraft, getDoc }}>
      {children}
    </DocsContext.Provider>
  );
}

export function useDocs() {
  const ctx = useContext(DocsContext);
  if (!ctx) throw new Error('useDocs must be used within DocsProvider');
  return ctx;
}
