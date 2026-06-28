import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './shell.css';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: '§' },
  { to: '/chat', label: 'New Matter', icon: '✎' },
  { to: '/documents', label: 'My Documents', icon: '▤' },
];

export default function Sidebar() {
  const { user, isAuthed, openLogin, logout } = useAuth();

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="sidebar-mark">न्याय</span>
        <span className="sidebar-tag">NYAYA</span>
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
            end={item.to === '/'}
          >
            <span className="sidebar-link-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-foot">
        {isAuthed ? (
          <button className="sidebar-account" onClick={logout} title="Sign out">
            <span className="sidebar-avatar">{user.name[0].toUpperCase()}</span>
            <span className="sidebar-account-name">{user.name}</span>
          </button>
        ) : (
          <button className="sidebar-signin" onClick={openLogin}>
            Sign in
          </button>
        )}
      </div>
    </aside>
  );
}
