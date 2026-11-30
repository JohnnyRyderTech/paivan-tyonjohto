import { useState } from 'react';
import ShiftCard from './ShiftCard.jsx';
import Timeline from './Timeline.jsx';
import { toMinutes } from '../logic/schedule.js';

const VIEW_KEY = 'paivan-tyonjohto:view';
const readView = () => { try { return localStorage.getItem(VIEW_KEY) || 'timeline'; } catch { return 'timeline'; } };

export default function DayView({ state, now, selectedShiftId, onSelect }) {
  const [view, setView] = useState(readView);
  const choose = (v) => { setView(v); try { localStorage.setItem(VIEW_KEY, v); } catch { /* ohitetaan */ } };
  const shifts = [...state.shifts].sort((a, b) => toMinutes(a.start) - toMinutes(b.start));

  return (
    <div className="card">
      <div className="card-head">
        <h2>Päivän vuorot</h2>
        <div className="segmented" role="tablist" aria-label="Näkymä">
          <button role="tab" aria-selected={view === 'timeline'} className={view === 'timeline' ? 'active' : ''} onClick={() => choose('timeline')}>Aikajana</button>
          <button role="tab" aria-selected={view === 'list'} className={view === 'list' ? 'active' : ''} onClick={() => choose('list')}>Lista</button>
        </div>
      </div>

      {view === 'timeline' ? (
        <Timeline state={state} now={now} selectedShiftId={selectedShiftId} onSelect={onSelect} />
      ) : (
        <div className="shift-list">
          {shifts.map((shift) => (
            <ShiftCard
              key={shift.id}
              shift={shift}
              now={now}
              site={state.sites.find((s) => s.id === shift.siteId)}
              cleaner={state.cleaners.find((c) => c.id === shift.cleanerId)}
              selected={shift.id === selectedShiftId}
              onSelect={() => onSelect(shift.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
