import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import AuthModal from '../modals/AuthModal';
import DocumentPanel from '../panels/DocumentPanel';
import { useAuth } from '../../context/AuthContext';
import './shell.css';

export default function AppShell() {
  const { authModalMode } = useAuth();

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="app-content scroll-region">
        <Outlet />
      </main>

      {authModalMode && <AuthModal mode={authModalMode} />}
      <DocumentPanel />
    </div>
  );
}
