import './shell.css';

export default function TopBar({ title, eyebrow, action }) {
  return (
    <header className="topbar">
      <div className="topbar-titles">
        {eyebrow && <div className="topbar-eyebrow">{eyebrow}</div>}
        <h1 className="topbar-title">{title}</h1>
      </div>
      {action && <div className="topbar-action">{action}</div>}
    </header>
  );
}
