import { useNavigate } from 'react-router-dom';
import TopBar from '../components/shell/TopBar';
import './pages.css';

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <>
      <TopBar eyebrow="§ 404" title="No such filing" />
      <div className="page-body">
        <div className="empty-state">
          <p>This page doesn't exist in the case file.</p>
          <button className="intent-other" onClick={() => navigate('/')}>Back to dashboard →</button>
        </div>
      </div>
    </>
  );
}
