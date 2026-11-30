import { useState } from 'react';
import { validateShift, findScheduleIssue, describeIssue } from '../logic/schedule.js';

// Pääpolku: uuden vuoron lisäys. Tarkistaa kentät, päällekkäisyydet ja siirtymäajan.
export default function AddShiftForm({ state, dispatch }) {
  const empty = { siteId: '', cleanerId: '', start: '', end: '' };
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState([]);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  function handleSubmit(e) {
    e.preventDefault();
    const shift = { ...form, cleanerId: form.cleanerId || null };
    const errs = validateShift(shift);
    if (shift.cleanerId && errs.length === 0) {
      const issue = findScheduleIssue(state.shifts, shift.cleanerId, shift, state.sites);
      if (issue) errs.push(`Ei onnistu: ${describeIssue(issue)}.`);
    }
    setErrors(errs);
    if (errs.length) return;
    dispatch({ type: 'ADD_SHIFT', shift });
    setForm(empty);
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>Lisää vuoro</h2>
      <div className="form-grid">
        <label className="field field-wide">
          <span>Kohde</span>
          <select value={form.siteId} onChange={update('siteId')}>
            <option value="">Valitse kohde…</option>
            {state.sites.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
        <label className="field field-wide">
          <span>Siivooja</span>
          <select value={form.cleanerId} onChange={update('cleanerId')}>
            <option value="">Ei vielä tekijää</option>
            {state.cleaners.filter((c) => c.status === 'active').map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Alkaa</span>
          <input type="time" value={form.start} onChange={update('start')} />
        </label>
        <label className="field">
          <span>Päättyy</span>
          <input type="time" value={form.end} onChange={update('end')} />
        </label>
        <button className="btn form-submit" type="submit">Lisää vuoro</button>
      </div>
      {errors.length > 0 && <ul className="errors small" role="alert">{errors.map((er) => <li key={er}>{er}</li>)}</ul>}
    </form>
  );
}
