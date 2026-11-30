import { useEffect, useRef } from 'react';
import { toMinutes, weeklyLoad } from '../logic/schedule.js';
import { shiftPhase } from '../logic/clock.js';
import { badgeKind, fmtHours, phaseLabel } from './format.js';
import LoadMeter from './LoadMeter.jsx';

// Siivoojan tiedot modaali-ikkunassa. Natiivi <dialog>: Esc sulkee ja fokus pysyy ikkunassa.
export default function CleanerModal({ state, cleanerId, now, onClose, onMarkSick, onOpenSite }) {
  const ref = useRef(null);
  const cleaner = state.cleaners.find((c) => c.id === cleanerId);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  if (!cleaner) return null;

  const load = weeklyLoad(cleaner, state.shifts);
  const todays = state.shifts
    .filter((s) => s.cleanerId === cleaner.id)
    .sort((a, b) => toMinutes(a.start) - toMinutes(b.start));
  const knownSites = cleaner.knownSiteIds.map((id) => state.sites.find((s) => s.id === id)).filter(Boolean);
  const siteName = (id) => state.sites.find((s) => s.id === id)?.name;

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby="cleaner-modal-title"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current.close()} // klikkaus taustaan sulkee
    >
      <div className="modal-body">
        <div className="card-head">
          <h2 id="cleaner-modal-title">{cleaner.name}</h2>
          <button className="btn-link small" onClick={() => ref.current.close()} autoFocus>Sulje</button>
        </div>
        <p className="small">
          {cleaner.status === 'sick'
            ? <span className="badge badge-unassigned">Sairas{cleaner.sickFrom ? ` klo ${cleaner.sickFrom} alkaen` : ''}</span>
            : <span className="badge badge-assigned">Työvuorossa</span>}
          {' '}{cleaner.area} · <a href={`tel:${cleaner.phone.replace(/\s/g, '')}`}>{cleaner.phone}</a>
        </p>

        <h3>Viikon kuormitus</h3>
        <LoadMeter load={load} showLabel />
        <dl className="facts small">
          <dt>Muut päivät</dt><dd>{fmtHours(load.booked)} h</dd>
          <dt>Tänään</dt><dd>{fmtHours(load.today)} h</dd>
          <dt>Jäljellä</dt><dd>{fmtHours(load.remaining)} h</dd>
        </dl>

        <h3>Tämän päivän vuorot</h3>
        {todays.length === 0 ? (
          <p className="muted small">Ei vuoroja tänään.</p>
        ) : (
          <ul className="mini-list small">
            {todays.map((s) => {
              const phase = shiftPhase(s, now);
              return (
                <li key={s.id} className={s.status === 'cancelled' ? 'is-cancelled' : ''}>
                  <span className="shift-time">{s.start}–{s.end}</span>
                  <span>{siteName(s.siteId)}</span>
                  <span className={`badge badge-${badgeKind(s, phase)}`}>{phase === 'late' && '⚠ '}{phaseLabel(s, phase)}</span>
                </li>
              );
            })}
          </ul>
        )}

        <h3>Tuntee kohteet</h3>
        <ul className="mini-list small">
          {knownSites.map((s) => (
            <li key={s.id}>
              <button className="site-link" onClick={() => { ref.current.close(); onOpenSite(s.id); }}>{s.name}</button>
              <span className="muted">{s.area}{s.keyRequired ? ' · avain hallussa' : ''}</span>
            </li>
          ))}
        </ul>

        {cleaner.status === 'active' && (
          <div className="modal-actions">
            <button className="btn" onClick={() => { onMarkSick(cleaner.id); ref.current.close(); }}>
              Merkitse sairaaksi
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
