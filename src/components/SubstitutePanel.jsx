import { suggestSubstitutes } from '../logic/substitutes.js';
import EscalationPanel from './EscalationPanel.jsx';
import { shiftPhase } from '../logic/clock.js';

const TITLE = {
  unassigned: 'Sijaisehdotukset',
  assigned: 'Siirrä vuoro',
  escalated: 'Eskaloitu vuoro',
  cancelled: 'Peruttu vuoro',
  done: 'Valmis vuoro',
};

export default function SubstitutePanel({ state, shift, now, onAssign, onEscalate, onNotified, onCancel, onCheckIn, onUnassign, onOpenSite, onClose }) {
  if (!shift) {
    return (
      <div className="card">
        <h2>Vuoron tiedot</h2>
        <p className="muted">
          Valitse vuoro listasta. Avoimelle vuorolle näytetään sijaisehdotukset,
          täytetyn vuoron voi siirtää toiselle tai merkitä asiakkaan perumaksi.
        </p>
      </div>
    );
  }

  const site = state.sites.find((s) => s.id === shift.siteId);
  const current = state.cleaners.find((c) => c.id === shift.cleanerId);
  const isCancelled = shift.status === 'cancelled';
  const isOpen = shift.status === 'unassigned' || shift.status === 'escalated';
  const { candidates, excluded } = isCancelled ? { candidates: [], excluded: [] } : suggestSubstitutes(shift, state);

  return (
    <div className={`card ${isOpen ? 'card-alert' : ''}`}>
      <div className="card-head">
        <h2>{TITLE[shift.status]}</h2>
        <button className="btn-link small" onClick={onClose}>Sulje</button>
      </div>
      <p>
        <button className="site-link" onClick={() => onOpenSite(site.id)} title="Näytä kohteen tiedot ja sijainti">
          {site?.name}
        </button>{' '}
        <span className="shift-time">{shift.start}–{shift.end}</span>
        <br />
        <span className="muted small">
          {current ? `Nyt: ${current.name}` : 'Ei tekijää'}
          {site?.keyRequired ? ' · vaatii avaimen' : ''}
        </span>
      </p>
      <button className="btn btn-small btn-ghost site-info-btn" onClick={() => onOpenSite(site.id)}>
        📍 Kohteen tiedot ja sijainti
      </button>

      {shiftPhase(shift, now) === 'late' && current && (
        <div className="notice notice-late">
          <p>
            <strong>⚠ Vuoroa ei ole aloitettu.</strong> {current.name} ei ole kirjautunut vuoroon,
            joka alkoi klo {shift.start} (kello nyt {now}).
          </p>
          <div className="button-row">
            <a className="btn btn-small btn-ghost" href={`tel:${current.phone.replace(/\s/g, '')}`}>Soita {current.phone}</a>
            <button className="btn btn-small btn-ghost" onClick={onCheckIn}>Merkitse aloitetuksi</button>
            <button className="btn btn-small btn-danger" onClick={onUnassign}>Avaa vuoro sijaiselle</button>
          </div>
        </div>
      )}

      {isCancelled && (
        <p className="muted small">
          Asiakas perui vuoron. Aika ja tunnit vapautuivat. Jos peruma kirjattiin vahingossa, käytä <em>Kumoa</em>-toimintoa.
        </p>
      )}

      {shift.status === 'escalated' && (
        <EscalationPanel key={shift.id} site={site} shift={shift} onNotified={onNotified} />
      )}

      {!isCancelled && (
        candidates.length === 0 ? (
          shift.status !== 'escalated' && (
            <div className="notice">
              <p>{isOpen ? 'Sopivaa sijaista ei löytynyt.' : 'Kukaan muu ei ole vapaana tähän aikaan.'}</p>
              {shift.status === 'unassigned' && (
                <button className="btn btn-danger" onClick={onEscalate}>Eskaloi: ilmoita asiakkaalle</button>
              )}
            </div>
          )
        ) : (
          <>
            {shift.status === 'escalated' && <h3>Sijainen vapautui</h3>}
            <ol className="list">
              {candidates.map(({ cleaner, score, reasons }) => (
                <li key={cleaner.id}>
                  <div className="row-text">
                    <strong>{cleaner.name}</strong> <span className="muted small">({score} p)</span>
                    <div className="muted small">{reasons.join(' · ') || 'Vapaana'}</div>
                  </div>
                  <div className="row-action row-action-narrow">
                    <button className="btn btn-small btn-block" onClick={() => onAssign(cleaner.id)}>
                      {isOpen ? 'Valitse' : 'Siirrä'}
                    </button>
                  </div>
                </li>
              ))}
            </ol>
          </>
        )
      )}

      {excluded.length > 0 && (
        <details>
          <summary className="muted small">Miksi muita ei ehdoteta? ({excluded.length})</summary>
          <ul className="small">
            {excluded.map(({ cleaner, blockers }) => (
              <li key={cleaner.id}>{cleaner.name}: {blockers.join(', ')}</li>
            ))}
          </ul>
        </details>
      )}

      {!isCancelled && shift.status !== 'done' && (
        <div className="panel-footer">
          <button className="btn btn-small btn-ghost-danger" onClick={onCancel}>Asiakas perui vuoron</button>
        </div>
      )}
    </div>
  );
}
