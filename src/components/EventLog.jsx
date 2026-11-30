export default function EventLog({ log }) {
  return (
    <div className="card">
      <h2>Tapahtumaloki</h2>
      {log.length === 0 ? (
        <p className="muted small">Ei tapahtumia vielä.</p>
      ) : (
        <ul className="log small">
          {log.map((e) => (
            <li key={e.id}>
              <span className="muted">{new Date(e.time).toLocaleTimeString('fi-FI', { hour: '2-digit', minute: '2-digit' })}</span>{' '}
              {e.message}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
