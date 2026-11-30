// Vuorojen aikalaskenta, validointi ja aikataulutörmäykset. Puhtaita funktioita: helppo testata.

/** Siirtymäaika eri alueiden kohteiden välillä (min). Saman alueen sisällä peräkkäiset vuorot käyvät. */
export const TRAVEL_BUFFER_MIN = 30;

export function toMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function durationHours(shift) {
  return (toMinutes(shift.end) - toMinutes(shift.start)) / 60;
}

/** Peruttu vuoro ei varaa aikaa eikä tunteja. Valmis vuoro on jo tehty, eikä se varaa enää aikaa. */
const blocksTime = (s) => s.status !== 'cancelled' && s.status !== 'done';
const countsHours = (s) => s.status !== 'cancelled';

/** Menevätkö kaksi vuoroa päällekkäin? Peräkkäiset (08:00–09:00 ja 09:00–10:00) eivät mene. */
export function overlaps(a, b) {
  return toMinutes(a.start) < toMinutes(b.end) && toMinutes(b.start) < toMinutes(a.end);
}

/** Minuutteja kahden vuoron välissä (0, jos päällekkäin). */
export function gapMinutes(a, b) {
  return Math.max(0, toMinutes(b.start) - toMinutes(a.end), toMinutes(a.start) - toMinutes(b.end));
}

/** Palauttaa siivoojan vuoron, joka menee päällekkäin ehdokasvuoron kanssa, tai null. */
export function findConflict(shifts, cleanerId, candidate) {
  return (
    shifts.find(
      (s) => s.cleanerId === cleanerId && s.id !== candidate.id && blocksTime(s) && overlaps(s, candidate),
    ) ?? null
  );
}

/**
 * Tarkistaa päällekkäisyyden JA siirtymäajan.
 * @returns {null | { type: 'overlap' | 'travel', shift, fromArea?, toArea? }}
 */
export function findScheduleIssue(shifts, cleanerId, candidate, sites) {
  const overlap = findConflict(shifts, cleanerId, candidate);
  if (overlap) return { type: 'overlap', shift: overlap };

  const areaOf = (siteId) => sites.find((s) => s.id === siteId)?.area;
  const toArea = areaOf(candidate.siteId);
  const tooClose = shifts.find(
    (s) =>
      s.cleanerId === cleanerId &&
      s.id !== candidate.id &&
      blocksTime(s) &&
      areaOf(s.siteId) !== toArea &&
      gapMinutes(s, candidate) < TRAVEL_BUFFER_MIN,
  );
  return tooClose ? { type: 'travel', shift: tooClose, fromArea: areaOf(tooClose.siteId), toArea } : null;
}

/** Ihmisluettava selitys findScheduleIssue-tulokselle. */
export function describeIssue(issue) {
  const { start, end } = issue.shift;
  if (issue.type === 'overlap') return `Päällekkäinen vuoro ${start}–${end}`;
  return `Ei ehdi siirtyä: vuoro ${start}–${end} (${issue.fromArea}), siirtymä vaatii ${TRAVEL_BUFFER_MIN} min`;
}

/** Siivoojan tämän päivän vuorojen tunnit yhteensä (perutut eivät lasketa). */
export function hoursToday(shifts, cleanerId) {
  return shifts
    .filter((s) => s.cleanerId === cleanerId && countsHours(s))
    .reduce((sum, s) => sum + durationHours(s), 0);
}

/** Viikon kuormitus: muiden päivien tunnit + tämän päivän vuorot suhteessa viikkomaksimiin. */
export function weeklyLoad(cleaner, shifts) {
  const today = hoursToday(shifts, cleaner.id);
  const total = cleaner.weeklyHoursBooked + today;
  const ratio = total / cleaner.weeklyMaxHours;
  const level = ratio >= 1 ? 'full' : ratio >= 0.85 ? 'high' : 'ok';
  return {
    booked: cleaner.weeklyHoursBooked,
    today,
    total,
    max: cleaner.weeklyMaxHours,
    remaining: Math.max(0, cleaner.weeklyMaxHours - total),
    ratio,
    level,
  };
}

/**
 * Vuorot, jotka aukeavat, kun siivooja sairastuu.
 * from = "HH:MM" → vain tästä kellonajasta alkaen alkavat vuorot; null → koko päivä.
 * Aiemmin alkaneet vuorot pysyvät hänen nimissään (ne on jo aloitettu tai tehty).
 */
export function shiftsOpenedBySickness(shifts, cleanerId, from = null) {
  return shifts.filter(
    (s) =>
      s.cleanerId === cleanerId &&
      s.status !== 'done' &&
      s.status !== 'cancelled' &&
      (from === null || toMinutes(s.start) >= toMinutes(from)),
  );
}

/** Uuden tai muokatun vuoron perusvalidointi. Palauttaa virheilmoitusten listan (tyhjä = ok). */
export function validateShift(shift) {
  const errors = [];
  const timeRe = /^([01]\d|2[0-3]):[0-5]\d$/;
  if (!shift.siteId) errors.push('Valitse kohde.');
  if (!timeRe.test(shift.start ?? '')) errors.push('Alkuaika puuttuu tai on väärässä muodossa.');
  if (!timeRe.test(shift.end ?? '')) errors.push('Loppuaika puuttuu tai on väärässä muodossa.');
  if (errors.length === 0 && toMinutes(shift.end) <= toMinutes(shift.start)) {
    errors.push('Loppuajan pitää olla alkuajan jälkeen.');
  }
  return errors;
}
