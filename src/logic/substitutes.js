// Sijaisehdotukset avoimelle vuorolle.
// Ehdottomat ehdot (blockers) pudottavat ehdokkaan pois, pehmeät ehdot antavat pisteitä.

import { describeIssue, durationHours, findScheduleIssue, hoursToday } from './schedule.js';

export const SCORE = {
  KNOWS_SITE: 3, // tuntee kohteen / avain hallussa
  SAME_AREA: 2, // sama alue, lyhyt siirtymä
  LIGHT_DAY: 1, // alle 3 h vuoroja tänään, kuorma tasaantuu
};

/**
 * @returns {{ candidates: Array<{cleaner, score, reasons: string[]}>,
 *             excluded:   Array<{cleaner, blockers: string[]}> }}
 */
export function suggestSubstitutes(shift, { cleaners, sites, shifts }) {
  const site = sites.find((s) => s.id === shift.siteId);
  const candidates = [];
  const excluded = [];

  for (const cleaner of cleaners) {
    if (cleaner.id === shift.originalCleanerId) continue; // sairastunut itse
    if (cleaner.id === shift.cleanerId) continue; // vuoron nykyinen tekijä (siirrossa)

    const blockers = [];
    const reasons = [];
    let score = 0;

    if (cleaner.status !== 'active') blockers.push('Ei työvuorossa (poissa)');

    const issue = findScheduleIssue(shifts, cleaner.id, shift, sites);
    if (issue) blockers.push(describeIssue(issue));

    const todayHours = hoursToday(shifts, cleaner.id);
    const totalAfter = cleaner.weeklyHoursBooked + todayHours + durationHours(shift);
    if (totalAfter > cleaner.weeklyMaxHours) {
      blockers.push(`Viikkotunnit ylittyisivät (${totalAfter} / ${cleaner.weeklyMaxHours} h)`);
    }

    if (blockers.length > 0) {
      excluded.push({ cleaner, blockers });
      continue;
    }

    if (cleaner.knownSiteIds.includes(shift.siteId)) {
      score += SCORE.KNOWS_SITE;
      reasons.push(site?.keyRequired ? 'Tuntee kohteen, avain hallussa' : 'Tuntee kohteen');
    }
    if (site && cleaner.area === site.area) {
      score += SCORE.SAME_AREA;
      reasons.push(`Sama alue (${site.area})`);
    }
    if (todayHours < 3) {
      score += SCORE.LIGHT_DAY;
      reasons.push('Kevyt päivä');
    }

    candidates.push({ cleaner, score, reasons });
  }

  candidates.sort((a, b) => b.score - a.score || a.cleaner.name.localeCompare(b.cleaner.name, 'fi'));
  return { candidates, excluded };
}
