import { useEffect, useRef } from 'react';
import { shiftPhase, DAY_END_MIN, DAY_START_MIN } from '../logic/clock.js';
import { toMinutes } from '../logic/schedule.js';
import { phaseLabel } from './format.js';

/** Jakaa rivin vuorot "kaistoille", jotta päällekkäiset palkit eivät peitä toisiaan. */
function toLanes(shifts) {
  const lanes = [];
  [...shifts].sort((a, b) => toMinutes(a.start) - toMinutes(b.start)).forEach((s) => {
    const lane = lanes.find((l) => toMinutes(l.at(-1).end) <= toMinutes(s.start));
    if (lane) lane.push(s); else lanes.push([s]);
  });
  return lanes;
}

export default function Timeline({ state, now, selectedShiftId, onSelect }) {
  const scrollRef = useRef(null);

  // Kapealla näytöllä aikajana vierii itsestään niin, että nykyhetken viiva pysyy näkyvissä
  useEffect(() => {
    const box = scrollRef.current;
    const line = box?.querySelector('.tl-now');
    if (!box || !line || box.scrollWidth <= box.clientWidth) return;
    const b = box.getBoundingClientRect();
    const x = line.getBoundingClientRect().left;
    const labelW = box.querySelector('.tl-label')?.offsetWidth ?? 0;
    if (x < b.left + labelW + 24 || x > b.right - 24) {
      box.scrollBy({ left: x - (b.left + labelW + (b.width - labelW) / 3), behavior: 'smooth' });
    }
  }, [now]);

  const start = Math.min(DAY_START_MIN, ...state.shifts.map((s) => Math.floor(toMinutes(s.start) / 60) * 60));
  const end = Math.max(DAY_END_MIN, ...state.shifts.map((s) => Math.ceil(toMinutes(s.end) / 60) * 60));
  const span = end - start;
  const pct = (min) => ((min - start) / span) * 100;
  const hours = Array.from({ length: span / 60 + 1 }, (_, i) => start + i * 60);
  const siteOf = (id) => state.sites.find((s) => s.id === id);

  const open = state.shifts.filter((s) => !s.cleanerId && s.status !== 'cancelled');
  const rows = [
    ...(open.length ? [{ key: 'open', label: 'Ilman tekijää', sub: `${open.length} vuoroa`, shifts: open, alert: true }] : []),
    ...state.cleaners.map((c) => ({
      key: c.id,
      label: c.name,
      sub: c.status === 'sick' ? `Sairas${c.sickFrom ? ` klo ${c.sickFrom} alkaen` : ''}` : c.area,
      sick: c.status === 'sick',
      shifts: state.shifts.filter((s) => s.cleanerId === c.id),
    })),
  ];

  return (
    <div className="timeline" ref={scrollRef} role="region" aria-label="Aikajana siivoojittain" tabIndex={0}>
      <div className="tl-inner">
        <div className="tl-row tl-axis">
          <div className="tl-label" />
          <div className="tl-track">
            {hours.map((h) => (
              <span key={h} className={`tl-hour ${h === start ? 'tl-hour-first' : ''} ${h === end ? 'tl-hour-last' : ''}`} style={{ left: `${pct(h)}%` }}>{String(h / 60).padStart(2, '0')}</span>
            ))}
          </div>
        </div>

        {rows.map((row) => {
          const lanes = toLanes(row.shifts);
          return (
            <div key={row.key} className={`tl-row ${row.alert ? 'tl-row-alert' : ''} ${row.sick ? 'tl-row-sick' : ''}`}>
              <div className="tl-label">
                <strong>{row.label}</strong>
                <span className="muted small">{row.sub}</span>
              </div>
              <div className="tl-track" style={{ height: `${Math.max(1, lanes.length) * 40 + 8}px` }}>
                {hours.map((h) => <span key={h} className="tl-grid" style={{ left: `${pct(h)}%` }} />)}
                {lanes.flatMap((lane, li) =>
                  lane.map((s) => {
                    const phase = shiftPhase(s, now);
                    const site = siteOf(s.siteId);
                    const left = pct(toMinutes(s.start));
                    const width = pct(toMinutes(s.end)) - left;
                    return (
                      <button
                        key={s.id}
                        className={`tl-bar tl-${s.status} tl-phase-${phase} ${s.id === selectedShiftId ? 'is-selected' : ''}`}
                        style={{ left: `${left}%`, width: `${width}%`, top: `${4 + li * 40}px` }}
                        onClick={() => onSelect(s.id)}
                        title={`${site?.name} ${s.start}–${s.end} · ${phaseLabel(s, phase)}`}
                      >
                        <span className="tl-bar-name">{phase === 'late' && '⚠ '}{site?.short ?? site?.name}</span>
                        <span className="tl-bar-time">{s.start}–{s.end}</span>
                      </button>
                    );
                  }),
                )}
                <span className="tl-now" style={{ left: `${pct(toMinutes(now))}%` }} aria-hidden="true" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
