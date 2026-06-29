import { useAuth } from '../../context/AuthContext';
import './common.css';

export default function SignedOutPrompt({ message = 'Sign in to see your documents.' }) {
  const { openLogin, openSignup } = useAuth();
  return (
    <div className="signedout-prompt">
      <p>{message}</p>
      <div className="signedout-actions">
        <button className="signedout-btn-primary" onClick={openLogin}>Sign in</button>
        <button className="signedout-btn-ghost" onClick={openSignup}>Create an account</button>
      </div>
    </div>
  );
}
