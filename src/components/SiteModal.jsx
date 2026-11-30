import { useEffect, useRef } from 'react';
import { shiftPhase } from '../logic/clock.js';
import { mapsDirectionsUrl, mapsSearchUrl } from '../logic/maps.js';
import { toMinutes } from '../logic/schedule.js';
import { badgeKind, phaseLabel } from './format.js';

// Kohteen tiedot: osoite + Google Maps, yhteyshenkilö, kulkuohjeet, päivän vuorot ja kohteen tuntevat siivoojat.
export default function SiteModal({ state, siteId, now, onClose }) {
  const ref = useRef(null);
  const site = state.sites.find((s) => s.id === siteId);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  if (!site) return null;

  const close = () => ref.current.close();
  const shifts = state.shifts
    .filter((s) => s.siteId === site.id)
    .sort((a, b) => toMinutes(a.start) - toMinutes(b.start));
  const cleanerName = (id) => state.cleaners.find((c) => c.id === id)?.name;
  const knownBy = state.cleaners.filter((c) => c.knownSiteIds.includes(site.id));
  const tel = (phone) => `tel:${phone.replace(/\s/g, '')}`;

  return (
    <dialog ref={ref} className="modal" aria-labelledby="site-modal-title" onClose={onClose}
      onClick={(e) => e.target === ref.current && close()}>
      <div className="modal-body">
        <div className="card-head">
          <h2 id="site-modal-title">{site.name}</h2>
          <button className="btn-link small" onClick={close} autoFocus>Sulje</button>
        </div>
        <p className="small muted">
          {site.customer} · {site.area}
          {site.keyRequired && <> · <span className="badge badge-escalated">Vaatii avaimen</span></>}
        </p>

        <div className="address-card">
          <span className="address-pin" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" />
            </svg>
          </span>
          <div className="address-text">
            <strong>{site.address}</strong>
            <span className="muted small">Keksitty osoite, joten kartta näyttää postinumeroalueen</span>
          </div>
          <div className="button-row maps-actions">
            <a className="btn btn-small" href={mapsSearchUrl(site.address)} target="_blank" rel="noopener noreferrer">
              Avaa Google Mapsissa ↗
            </a>
            <a className="btn btn-small btn-ghost" href={mapsDirectionsUrl(site.address)} target="_blank" rel="noopener noreferrer">
              Reittiohjeet ↗
            </a>
          </div>
        </div>

        <h3>Yhteyshenkilö</h3>
        <div className="contact">
          <strong>{site.contact.name}</strong>
          <a className="small" href={tel(site.contact.phone)}>{site.contact.phone}</a>
          <a className="small" href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
        </div>

        {site.notes && (
          <>
            <h3>Kulkuohjeet</h3>
            <p className="small notes">{site.notes}</p>
          </>
        )}

        <h3>Tämän päivän vuorot</h3>
        {shifts.length === 0 ? <p className="muted small">Ei vuoroja tänään.</p> : (
          <ul className="mini-list small">
            {shifts.map((s) => {
              const phase = shiftPhase(s, now);
              return (
                <li key={s.id} className={s.status === 'cancelled' ? 'is-cancelled' : ''}>
                  <span className="shift-time">{s.start}–{s.end}</span>
                  <span>{cleanerName(s.cleanerId) ?? 'Ei tekijää'}</span>
                  <span className={`badge badge-${badgeKind(s, phase)}`}>{phase === 'late' && '⚠ '}{phaseLabel(s, phase)}</span>
                </li>
              );
            })}
          </ul>
        )}

        <h3>Tuntee kohteen</h3>
        {knownBy.length === 0 ? <p className="muted small">Kukaan ei vielä tunne kohdetta.</p> : (
          <ul className="mini-list small">
            {knownBy.map((c) => (
              <li key={c.id}>
                <span>{c.name}</span>
                <span className="muted">
                  {c.status === 'sick' ? 'Sairas' : c.area}{site.keyRequired ? ' · avain hallussa' : ''}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </dialog>
  );
}
