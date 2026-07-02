import { useState } from 'react';
import Modal from './Modal';
import { useAuth } from '../../context/AuthContext';
import './modals.css';

export default function AuthModal({ mode }) {
  const { closeAuthModal, login, signup, openLogin, openSignup, authError } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const isSignup = mode === 'signup';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password || submitting) return;
    setSubmitting(true);
    try {
      if (isSignup) await signup(name || email.split('@')[0], email, password);
      else await login(email, password);
    } catch {
      // authError is already set by the context; keep the modal open
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal onClose={closeAuthModal} width={400}>
      <div className="auth-modal">
        <div className="auth-eyebrow">§ {isSignup ? 'New Filing' : 'Returning Client'}</div>
        <h2 className="auth-title">{isSignup ? 'Create your account' : 'Sign in to Nyaya'}</h2>
        <p className="auth-sub">
          {isSignup
            ? 'Your drafts and case history are saved to your account.'
            : 'Access your drafted documents and ongoing matters.'}
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          {isSignup && (
            <label className="auth-field">
              <span>Full name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="As it should appear on documents" />
            </label>
          )}
          <label className="auth-field">
            <span>Email</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
          </label>
          <label className="auth-field">
            <span>Password</span>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
          </label>

          {authError && <p className="auth-error">{authError}</p>}

          <button type="submit" className="auth-submit" disabled={submitting}>
            {submitting ? 'Please wait…' : isSignup ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <div className="auth-switch">
          {isSignup ? (
            <>Already have an account? <button onClick={openLogin}>Sign in</button></>
          ) : (
            <>New to Nyaya? <button onClick={openSignup}>Create an account</button></>
          )}
        </div>
      </div>
    </Modal>
  );
}
