import { shiftPhase } from '../logic/clock.js';
import { badgeKind, phaseLabel } from './format.js';

export default function ShiftCard({ shift, site, cleaner, now, selected, onSelect }) {
  const phase = shiftPhase(shift, now);
  return (
    <button className={`shift shift-${shift.status} ${phase === 'late' ? 'shift-late' : ''} ${selected ? 'is-selected' : ''}`} onClick={onSelect}>
      <span className="shift-time">{shift.start}–{shift.end}</span>
      <span className="shift-site">
        <strong>{site?.name}</strong>
        <span className="muted small">{site?.area}{site?.keyRequired ? ' · avain' : ''}</span>
      </span>
      <span className="shift-cleaner">{cleaner?.name ?? '—'}</span>
      <span className={`badge badge-${badgeKind(shift, phase)}`}>{phase === 'late' && '⚠ '}{phaseLabel(shift, phase)}</span>
    </button>
  );
}
