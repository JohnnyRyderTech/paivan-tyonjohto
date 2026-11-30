import { fmtHours } from './format.js';

/** Viikon kuormitusmittari. load = weeklyLoad()-funktion tulos. */
export default function LoadMeter({ load, showLabel = false }) {
  const pct = Math.min(load.ratio, 1) * 100;
  return (
    <div className="meter-wrap">
      <div
        className={`meter meter-${load.level}`}
        role="meter"
        aria-valuemin={0}
        aria-valuemax={load.max}
        aria-valuenow={load.total}
        aria-label={`Viikon tunnit ${fmtHours(load.total)} / ${fmtHours(load.max)}`}
      >
        <div className="meter-fill" style={{ width: `${pct}%` }} />
      </div>
      {showLabel && (
        <span className="small muted">{fmtHours(load.total)} / {fmtHours(load.max)} h</span>
      )}
    </div>
  );
}
