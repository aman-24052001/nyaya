import { createContext, useContext, useState, useCallback } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // null = signed out
  const [authModalMode, setAuthModalMode] = useState(null); // 'login' | 'signup' | null

  const openLogin = useCallback(() => setAuthModalMode('login'), []);
  const openSignup = useCallback(() => setAuthModalMode('signup'), []);
  const closeAuthModal = useCallback(() => setAuthModalMode(null), []);

  const login = useCallback((email) => {
    setUser({ name: email.split('@')[0], email });
    setAuthModalMode(null);
  }, []);

  const signup = useCallback((name, email) => {
    setUser({ name, email });
    setAuthModalMode(null);
  }, []);

  const logout = useCallback(() => setUser(null), []);

  return (
    <AuthContext.Provider value={{
      user, isAuthed: !!user,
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
