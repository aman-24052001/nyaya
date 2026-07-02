import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { api, getToken, setToken, getSessionId } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // null = signed out
  const [authModalMode, setAuthModalMode] = useState(null); // 'login' | 'signup' | null
  const [authError, setAuthError] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    if (!getToken()) { setAuthLoading(false); return; }
    api.me()
      .then(setUser)
      .catch(() => setToken(null))
      .finally(() => setAuthLoading(false));
  }, []);

  const openLogin = useCallback(() => { setAuthError(null); setAuthModalMode('login'); }, []);
  const openSignup = useCallback(() => { setAuthError(null); setAuthModalMode('signup'); }, []);
  const closeAuthModal = useCallback(() => { setAuthError(null); setAuthModalMode(null); }, []);

  // Anonymous drafts made before signing in get attached to the new account.
  const claimSessionMatters = useCallback(async () => {
    const sessionId = getSessionId();
    try {
      const anonMatters = await api.listMattersForSession(sessionId);
      await Promise.all(anonMatters.map(m => api.claimMatter(m.id)));
    } catch {
      // best-effort — a failed claim shouldn't block sign-in
    }
  }, []);

  const login = useCallback(async (email, password) => {
    setAuthError(null);
    try {
      const { access_token } = await api.login(email, password);
      setToken(access_token);
      const me = await api.me();
      await claimSessionMatters();
      setUser(me);
      setAuthModalMode(null);
      return me;
    } catch (err) {
      setAuthError(err.message);
      throw err;
    }
  }, [claimSessionMatters]);

  const signup = useCallback(async (name, email, password) => {
    setAuthError(null);
    try {
      const { access_token } = await api.signup(email, name, password);
      setToken(access_token);
      const me = await api.me();
      await claimSessionMatters();
      setUser(me);
      setAuthModalMode(null);
      return me;
    } catch (err) {
      setAuthError(err.message);
      throw err;
    }
  }, [claimSessionMatters]);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{
      user, isAuthed: !!user, authLoading, authError,
      authModalMode, openLogin, openSignup, closeAuthModal,
      login, signup, logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
