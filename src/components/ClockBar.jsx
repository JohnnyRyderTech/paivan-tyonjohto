import { useEffect, useState } from 'react';
import { DAY_END_MIN, DAY_START_MIN, fromMinutes } from '../logic/clock.js';

const STEP = 5;

// Simuloitu kello: liukusäädin, ±15 min ja toisto (5 min / 0,6 s).
export default function ClockBar({ nowMin, onChange, lateCount }) {
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return undefined;
    const id = setInterval(() => {
      onChange((m) => {
        if (m + STEP >= DAY_END_MIN) { setPlaying(false); return DAY_END_MIN; }
        return m + STEP;
      });
    }, 600);
    return () => clearInterval(id);
  }, [playing, onChange]);

  const clamp = (m) => Math.min(DAY_END_MIN, Math.max(DAY_START_MIN, m));

  return (
    <section className="clockbar" aria-label="Simuloitu kello">
      <div className="clock-now">
        <span className="clock-label">Simuloitu kello</span>
        <strong>{fromMinutes(nowMin)}</strong>
      </div>
      <div className="clock-controls">
        <button className="clock-btn" onClick={() => onChange((m) => clamp(m - 15))} aria-label="15 minuuttia taaksepäin">−15</button>
        <input
          type="range"
          min={DAY_START_MIN}
          max={DAY_END_MIN}
          step={STEP}
          value={nowMin}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label="Simuloitu kellonaika"
          aria-valuetext={fromMinutes(nowMin)}
        />
        <button className="clock-btn" onClick={() => onChange((m) => clamp(m + 15))} aria-label="15 minuuttia eteenpäin">+15</button>
      </div>
      <div className="clock-side">
        <button className="clock-play" onClick={() => setPlaying((p) => !p)} aria-pressed={playing}>
          {playing ? '❚❚ Pysäytä' : '▶ Toista'}
        </button>
        {lateCount > 0 && <span className="badge badge-late">⚠ {lateCount} ei aloitettu</span>}
      </div>
    </section>
  );
}
