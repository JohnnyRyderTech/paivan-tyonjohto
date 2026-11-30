// Sovelluksen tilamuutokset yhdessä paikassa. Puhdas funktio, joten testattavissa.
// Kumoaminen hoidetaan erikseen kääreellä (history.js).

import { createSeedState } from '../data/seed.js';
import { describeIssue, findScheduleIssue, shiftsOpenedBySickness, toMinutes, validateShift } from '../logic/schedule.js';

const nowStamp = () => new Date().toISOString();
const logEntry = (message) => ({ id: crypto.randomUUID(), time: nowStamp(), message });
const nameOf = (state, id) => state.cleaners.find((c) => c.id === id)?.name ?? '–';
const siteOf = (state, id) => state.sites.find((s) => s.id === id)?.name ?? '–';
const labelOf = (state, shift) => `${siteOf(state, shift.siteId)} ${shift.start}–${shift.end}`;
const withLog = (state, message, changes = {}) => ({ ...state, ...changes, log: [logEntry(message), ...state.log] });
const updateShift = (state, id, patch) => state.shifts.map((s) => (s.id === id ? { ...s, ...patch } : s));

export function reducer(state, action) {
  switch (action.type) {
    // POIKKEUS: siivooja sairastuu → hänen tulevat vuoronsa jäävät ilman tekijää.
    // from = "HH:MM" (sairas tästä alkaen) tai puuttuu (koko päivä).
    case 'MARK_SICK': {
      const { cleanerId, from = null } = action;
      const affected = shiftsOpenedBySickness(state.shifts, cleanerId, from);
      const when = from ? ` klo ${from} alkaen` : '';
      return withLog(state, `${nameOf(state, cleanerId)} sairastui${when}, ${affected.length} vuoroa jäi ilman tekijää.`, {
        cleaners: state.cleaners.map((c) => (c.id === cleanerId ? { ...c, status: 'sick', sickFrom: from } : c)),
        shifts: state.shifts.map((s) =>
          affected.includes(s)
            ? { ...s, cleanerId: null, originalCleanerId: cleanerId, status: 'unassigned', checkIn: null }
            : s,
        ),
      });
    }

    // Vuoro avataan uudelleen (esim. tekijä ei ilmestynyt), jotta sille voi valita sijaisen
    case 'UNASSIGN': {
      const shift = state.shifts.find((s) => s.id === action.shiftId);
      if (!shift || !shift.cleanerId || shift.status === 'cancelled') return state;
      return withLog(state, `Avattu uudelleen: ${labelOf(state, shift)} (${nameOf(state, shift.cleanerId)} ei aloittanut).`, {
        shifts: updateShift(state, shift.id, {
          cleanerId: null, originalCleanerId: shift.cleanerId, status: 'unassigned', checkIn: null,
        }),
      });
    }

    // Työnjohtaja kirjaa vuoron aloitetuksi (esim. soiton jälkeen)
    case 'CHECK_IN': {
      const shift = state.shifts.find((s) => s.id === action.shiftId);
      if (!shift || !shift.cleanerId || !action.time) return state;
      return withLog(state, `Aloitettu klo ${action.time}: ${labelOf(state, shift)} (${nameOf(state, shift.cleanerId)}).`, {
        shifts: updateShift(state, shift.id, { checkIn: action.time }),
      });
    }

    // PÄÄPOLKU + POIKKEUS: sijaisen valinta avoimelle vuorolle tai vuoron siirto toiselle
    case 'ASSIGN': {
      const { shiftId, cleanerId } = action;
      const shift = state.shifts.find((s) => s.id === shiftId);
      const cleaner = state.cleaners.find((c) => c.id === cleanerId);
      if (!shift || !cleaner || shift.status === 'cancelled') return state;
      if (cleaner.status !== 'active') return withLog(state, `Estetty: ${cleaner.name} on poissa.`);

      const issue = findScheduleIssue(state.shifts, cleanerId, shift, state.sites);
      if (issue) return withLog(state, `Estetty: ${cleaner.name}: ${describeIssue(issue).toLowerCase()}.`);

      const message = shift.cleanerId
        ? `Siirretty: ${labelOf(state, shift)}, ${nameOf(state, shift.cleanerId)} → ${cleaner.name}`
        : `Sijainen: ${labelOf(state, shift)} → ${cleaner.name}`;
      return withLog(state, message, {
        shifts: updateShift(state, shiftId, {
          cleanerId,
          status: 'assigned',
          customerNotified: false,
          // simulaatio: sijainen saapuu vuoron alkuun, tai heti jos vuoro on jo alkanut
          checkIn: action.now && toMinutes(action.now) > toMinutes(shift.start) ? action.now : shift.start,
        }),
      });
    }

    // Ei sopivaa sijaista → eskalointi (asiakkaalle ilmoitus)
    case 'ESCALATE': {
      const shift = state.shifts.find((s) => s.id === action.shiftId);
      if (!shift || shift.status !== 'unassigned') return state;
      return withLog(state, `Eskaloitu: ${labelOf(state, shift)}, ilmoita asiakkaalle.`, {
        shifts: updateShift(state, shift.id, { status: 'escalated' }),
      });
    }

    // Eskaloinnin päätös: asiakkaalle on ilmoitettu
    case 'MARK_NOTIFIED': {
      const shift = state.shifts.find((s) => s.id === action.shiftId);
      if (!shift || shift.status !== 'escalated' || shift.customerNotified) return state;
      const contact = state.sites.find((s) => s.id === shift.siteId)?.contact?.name ?? 'asiakas';
      return withLog(state, `Asiakkaalle ilmoitettu (${contact}): ${labelOf(state, shift)}`, {
        shifts: updateShift(state, shift.id, { customerNotified: true }),
      });
    }

    // Asiakkaan peruma: vuoro ei enää varaa aikaa eikä tunteja, ja tekijä vapautuu
    case 'CANCEL_SHIFT': {
      const shift = state.shifts.find((s) => s.id === action.shiftId);
      if (!shift || shift.status === 'cancelled' || shift.status === 'done') return state;
      const freed = shift.cleanerId ? `, ${nameOf(state, shift.cleanerId)} vapautui` : '';
      return withLog(state, `Asiakas perui: ${labelOf(state, shift)}${freed}.`, {
        shifts: updateShift(state, shift.id, { status: 'cancelled', previousStatus: shift.status }),
      });
    }

    // Uuden vuoron lisäys lomakkeelta (AddShiftForm tarkistaa ja näyttää virheet ennen tätä)
    case 'ADD_SHIFT': {
      if (validateShift(action.shift).length) return state;
      const shift = { ...action.shift, id: crypto.randomUUID(), status: action.shift.cleanerId ? 'assigned' : 'unassigned' };
      return withLog(state, `Uusi vuoro: ${labelOf(state, shift)}`, { shifts: [...state.shifts, shift] });
    }

    case 'RESET':
      return createSeedState();

    default:
      return state;
  }
}
