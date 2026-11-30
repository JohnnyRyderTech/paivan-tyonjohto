import { weeklyLoad } from '../logic/schedule.js';
import { fmtHours } from './format.js';
import LoadMeter from './LoadMeter.jsx';

export default function CleanerList({ cleaners, shifts, onMarkSick, onOpen }) {
  return (
    <div className="card">
      <div className="card-head">
        <h2>Siivoojat</h2>
        <span className="muted small">viikon tunnit</span>
      </div>
      <ul className="list">
        {cleaners.map((c) => {
          const load = weeklyLoad(c, shifts);
          return (
            <li key={c.id} className={`cleaner ${c.status === 'sick' ? 'is-sick' : ''}`}>
              <button className="name-link" onClick={() => onOpen(c.id)} title="Näytä tiedot">
                {c.name}
              </button>
              <div className="cleaner-meta">
                <span className="muted small">
                  {c.area} · {fmtHours(load.total)}/{fmtHours(load.max)} h
                </span>
                <div className="row-action">
                  {c.status === 'sick' ? (
                    <span className="badge badge-unassigned badge-block">{c.sickFrom ? `Sairas ${c.sickFrom}–` : 'Sairas'}</span>
                  ) : (
                    <button className="btn btn-small btn-block" onClick={() => onMarkSick(c.id)}>Merkitse sairaaksi</button>
                  )}
                </div>
              </div>
              <LoadMeter load={load} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
