import { useEffect, useState } from 'react';
import { useDemoState } from './state/useDemoState.js';
import { DAY_START_MIN, fromMinutes, lateShifts } from './logic/clock.js';
import Header from './components/Header.jsx';
import ClockBar from './components/ClockBar.jsx';
import DemoGuide from './components/DemoGuide.jsx';
import CleanerList from './components/CleanerList.jsx';
import CleanerModal from './components/CleanerModal.jsx';
import SickDialog from './components/SickDialog.jsx';
import SiteModal from './components/SiteModal.jsx';
import DayView from './components/DayView.jsx';
import AddShiftForm from './components/AddShiftForm.jsx';
import SubstitutePanel from './components/SubstitutePanel.jsx';
import EventLog from './components/EventLog.jsx';

export default function App() {
  const [state, dispatch, canUndo] = useDemoState();
  const [nowMin, setNowMin] = useState(DAY_START_MIN); // simuloitu kello, ei osa kumottavaa tilaa
  const [selectedShiftId, setSelectedShiftId] = useState(null);
  const [openCleanerId, setOpenCleanerId] = useState(null);
  const [sickCleanerId, setSickCleanerId] = useState(null);
  const [openSiteId, setOpenSiteId] = useState(null);

  const now = fromMinutes(nowMin);
  const selectedShift = state.shifts.find((s) => s.id === selectedShiftId) ?? null;
  const shiftAction = (type, extra = {}) => () => dispatch({ type, shiftId: selectedShift.id, ...extra });

  // Ctrl+Z / Cmd+Z kumoaa (paitsi tekstikentässä), Esc sulkee vuoron tiedot
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) setSelectedShiftId(null);
      const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey && !typing) {
        e.preventDefault();
        dispatch({ type: 'UNDO' });
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dispatch]);

  return (
    <div className="app">
      <Header
        state={state}
        canUndo={canUndo}
        onUndo={() => dispatch({ type: 'UNDO' })}
        onReset={() => { dispatch({ type: 'RESET' }); setSelectedShiftId(null); setNowMin(DAY_START_MIN); }}
      />
      <ClockBar nowMin={nowMin} onChange={setNowMin} lateCount={lateShifts(state.shifts, now).length} />
      <DemoGuide />
      <main className="layout">
        <aside className="col col-cleaners">
          <CleanerList
            cleaners={state.cleaners}
            shifts={state.shifts}
            onMarkSick={setSickCleanerId}
            onOpen={setOpenCleanerId}
          />
        </aside>
        <section className="col col-main">
          <DayView state={state} now={now} selectedShiftId={selectedShiftId} onSelect={setSelectedShiftId} />
          <AddShiftForm state={state} dispatch={dispatch} />
        </section>
        <aside className={`col col-side ${selectedShift ? 'has-selection' : ''}`}>
          {/* Mobiilissa valittu vuoro aukeaa alapaneeliksi (bottom sheet) */}
          {selectedShift && (
            <button className="sheet-backdrop" aria-label="Sulje vuoron tiedot" onClick={() => setSelectedShiftId(null)} />
          )}
          <div className="detail-pane">
            <SubstitutePanel
              state={state}
              shift={selectedShift}
              now={now}
              onAssign={(cleanerId) => dispatch({ type: 'ASSIGN', shiftId: selectedShift.id, cleanerId, now })}
              onEscalate={shiftAction('ESCALATE')}
              onNotified={shiftAction('MARK_NOTIFIED')}
              onCancel={shiftAction('CANCEL_SHIFT')}
              onCheckIn={shiftAction('CHECK_IN', { time: now })}
              onUnassign={shiftAction('UNASSIGN')}
              onOpenSite={setOpenSiteId}
              onClose={() => setSelectedShiftId(null)}
            />
          </div>
          <EventLog log={state.log} />
        </aside>
      </main>

      {openCleanerId && (
        <CleanerModal
          state={state}
          cleanerId={openCleanerId}
          now={now}
          onClose={() => setOpenCleanerId(null)}
          onMarkSick={setSickCleanerId}
          onOpenSite={setOpenSiteId}
        />
      )}
      {openSiteId && (
        <SiteModal state={state} siteId={openSiteId} now={now} onClose={() => setOpenSiteId(null)} />
      )}
      {sickCleanerId && (
        <SickDialog
          key={sickCleanerId}
          state={state}
          cleanerId={sickCleanerId}
          now={now}
          onConfirm={(from) => dispatch({ type: 'MARK_SICK', cleanerId: sickCleanerId, from })}
          onClose={() => setSickCleanerId(null)}
        />
      )}
    </div>
  );
}
