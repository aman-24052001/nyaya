import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { api } from '../lib/api';
import { useAuth } from './AuthContext';

const DocsContext = createContext(null);

// Backend <-> frontend field mapping. The backend has no `title`/`updatedAt`-
// as-camelCase concept, so we adapt at the boundary and keep components
// working against the same shape the mock data used.
function toFrontend(m) {
  return {
    id: m.id,
    ref: m.ref,
    title: m.title || `${m.domain} — ${m.recipient || 'Draft'}`,
    domain: m.domain,
    status: m.status === 'review' ? 'in_review' : m.status,
    recipient: m.recipient || '—',
    summary: m.body?.[0] || '',
    body: m.body || [],
    emergency: m.emergency,
    updatedAt: m.updated_at,
  };
}

export function DocsProvider({ children }) {
  const { isAuthed, authLoading } = useAuth();
  const [allDocs, setAllDocs] = useState([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const matters = await api.listMatters();
      setAllDocs(matters.map(toFrontend));
    } catch {
      setAllDocs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading) refresh();
  }, [authLoading, isAuthed, refresh]);

  // Creates a new draft matter, or updates an existing one if `id` is passed.
  const saveDraft = useCallback(async ({ id, title, domain, recipient, body }) => {
    let matter;
    if (id) {
      matter = await api.updateMatter(id, { title, recipient, body });
    } else {
      matter = await api.createMatter(domain, title);
      matter = await api.updateMatter(matter.id, { title, recipient, body });
    }
    setAllDocs(prev => {
      const next = prev.filter(d => d.id !== matter.id);
      return [toFrontend(matter), ...next];
    });
    return matter.id;
  }, []);

  const setStatus = useCallback(async (id, status) => {
    const backendStatus = status === 'in_review' ? 'review' : status;
    const matter = await api.setMatterStatus(id, backendStatus);
    setAllDocs(prev => prev.map(d => (d.id === id ? toFrontend(matter) : d)));
    return matter;
  }, []);

  const getDoc = useCallback((id) => allDocs.find(d => d.id === id), [allDocs]);

  return (
    <DocsContext.Provider value={{ allDocs, loading, saveDraft, setStatus, getDoc, refresh }}>
      {children}
    </DocsContext.Provider>
  );
}

export function useDocs() {
  const ctx = useContext(DocsContext);
  if (!ctx) throw new Error('useDocs must be used within DocsProvider');
  return ctx;
}
