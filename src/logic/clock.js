// Simuloitu kello ja vuoron vaihe suhteessa kellonaikaan. Puhtaita funktioita.
import { toMinutes } from './schedule.js';

/** Kuinka monta minuuttia vuoron alun jälkeen puuttuva kirjautuminen muuttuu varoitukseksi. */
export const GRACE_MIN = 10;
export const DAY_START_MIN = 5 * 60; // 05:00
export const DAY_END_MIN = 21 * 60; // 21:00

export function fromMinutes(min) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Vuoron vaihe kellonaikaan nähden.
 * checkIn = siivoojan kirjautumisaika vuoroon (simulaatiossa ennalta tiedossa, tai null = ei kirjaudu).
 * @returns 'cancelled' | 'open' | 'upcoming' | 'late' | 'inProgress' | 'completed'
 */
export function shiftPhase(shift, now) {
  if (shift.status === 'cancelled') return 'cancelled';
  if (!shift.cleanerId) return 'open';
  const nowMin = toMinutes(now);
  const checkedIn = shift.checkIn && toMinutes(shift.checkIn) <= nowMin;
  if (checkedIn) return nowMin >= toMinutes(shift.end) ? 'completed' : 'inProgress';
  if (nowMin >= toMinutes(shift.start) + GRACE_MIN) return 'late';
  return 'upcoming';
}

/** Vuorot, joiden tekijä ei ole kirjautunut, vaikka vuoro on alkanut (yli GRACE_MIN sitten). */
export function lateShifts(shifts, now) {
  return shifts.filter((s) => shiftPhase(s, now) === 'late');
}
