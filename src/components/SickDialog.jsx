import { useEffect, useRef, useState } from 'react';
import { shiftsOpenedBySickness, toMinutes } from '../logic/schedule.js';

// Sairastumisen kirjaus: koko päivä tai tietystä kellonajasta alkaen. Esikatselu näyttää, mitkä vuorot aukeavat.
export default function SickDialog({ state, cleanerId, now, onConfirm, onClose }) {
  const ref = useRef(null);
  const [mode, setMode] = useState('from');
  const [time, setTime] = useState(now);
  const cleaner = state.cleaners.find((c) => c.id === cleanerId);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  if (!cleaner) return null;

  const from = mode === 'day' ? null : time || null;
  const opened = shiftsOpenedBySickness(state.shifts, cleanerId, from);
  const kept = state.shifts
    .filter((s) => s.cleanerId === cleanerId && s.status !== 'cancelled' && !opened.includes(s))
    .sort((a, b) => toMinutes(a.start) - toMinutes(b.start));
  const siteName = (id) => state.sites.find((s) => s.id === id)?.name;
  const close = () => ref.current.close();

  return (
    <dialog ref={ref} className="modal" aria-labelledby="sick-title" onClose={onClose}
      onClick={(e) => e.target === ref.current && close()}>
      <form className="modal-body" method="dialog" onSubmit={(e) => { e.preventDefault(); onConfirm(from); close(); }}>
        <div className="card-head">
          <h2 id="sick-title">{cleaner.name} sairastui</h2>
          <button type="button" className="btn-link small" onClick={close}>Peruuta</button>
        </div>

        <fieldset className="choice">
          <label>
            <input type="radio" name="mode" checked={mode === 'from'} onChange={() => setMode('from')} />
            {' '}Alkaen klo{' '}
            <input type="time" value={time} onChange={(e) => { setTime(e.target.value); setMode('from'); }} aria-label="Sairas alkaen" />
            <span className="muted small"> (oletus: kello nyt)</span>
          </label>
          <label>
            <input type="radio" name="mode" checked={mode === 'day'} onChange={() => setMode('day')} />
            {' '}Koko päivä
          </label>
        </fieldset>

        <h3>Aukeavat vuorot ({opened.length})</h3>
        {opened.length === 0 ? <p className="muted small">Ei avautuvia vuoroja.</p> : (
          <ul className="mini-list small">
            {opened.map((s) => <li key={s.id}><span className="shift-time">{s.start}–{s.end}</span><span>{siteName(s.siteId)}</span></li>)}
          </ul>
        )}
        {kept.length > 0 && (
          <>
            <h3>Jäävät hänelle (alkaneet ennen)</h3>
            <ul className="mini-list small">
              {kept.map((s) => <li key={s.id}><span className="shift-time">{s.start}–{s.end}</span><span>{siteName(s.siteId)}</span></li>)}
            </ul>
          </>
        )}

        <div className="modal-actions">
          <button type="submit" className="btn btn-danger">Merkitse sairaaksi</button>
        </div>
      </form>
    </dialog>
  );
}
