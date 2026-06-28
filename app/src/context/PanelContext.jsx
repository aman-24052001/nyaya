import { createContext, useContext, useState, useCallback } from 'react';

const PanelContext = createContext(null);

export function PanelProvider({ children }) {
  const [openDocId, setOpenDocId] = useState(null);

  const openDocument = useCallback((id) => setOpenDocId(id), []);
  const closePanel = useCallback(() => setOpenDocId(null), []);

  return (
    <PanelContext.Provider value={{ openDocId, openDocument, closePanel }}>
      {children}
    </PanelContext.Provider>
  );
}

export function usePanel() {
  const ctx = useContext(PanelContext);
  if (!ctx) throw new Error('usePanel must be used within PanelProvider');
  return ctx;
}
