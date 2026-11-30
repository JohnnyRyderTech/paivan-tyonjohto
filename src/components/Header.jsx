export default function Header({ state, onReset, onUndo, canUndo }) {
  const count = (status) => state.shifts.filter((s) => s.status === status).length;
  const today = new Date().toLocaleDateString('fi-FI', { weekday: 'long', day: 'numeric', month: 'numeric' });
  const cancelled = count('cancelled');

  return (
    <header className="header">
      <div className="brand">
        <span className="logo" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
        <div>
          <h1>Päivän työnjohto</h1>
          <p className="muted small">{today} · Demo Siivous Oy · keksityt tiedot</p>
        </div>
      </div>
      <div className="summary" aria-label="Päivän tilanne">
        <span className="stat stat-ok"><b>{count('assigned')}</b> kunnossa</span>
        <span className="stat stat-warn"><b>{count('unassigned')}</b> ilman tekijää</span>
        <span className="stat stat-esc"><b>{count('escalated')}</b> eskaloitu</span>
        {cancelled > 0 && <span className="stat stat-muted"><b>{cancelled}</b> peruttu</span>}
      </div>
      <div className="header-actions">
        <button className="btn btn-ghost btn-small" onClick={onUndo} disabled={!canUndo} title="Kumoa viimeisin toiminto (Ctrl+Z)">↶ Kumoa</button>
        <button className="btn btn-ghost btn-small" onClick={onReset}>Palauta demodata</button>
      </div>
    </header>
  );
}
