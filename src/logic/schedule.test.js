import { describe, it, expect } from 'vitest';
import { overlaps, findConflict, durationHours, validateShift } from './schedule.js';

describe('overlaps', () => {
  it('tunnistaa päällekkäiset vuorot', () => {
    expect(overlaps({ start: '08:00', end: '10:00' }, { start: '09:00', end: '11:00' })).toBe(true);
  });
  it('peräkkäiset vuorot eivät ole päällekkäisiä', () => {
    expect(overlaps({ start: '08:00', end: '09:00' }, { start: '09:00', end: '10:00' })).toBe(false);
  });
});

describe('findConflict', () => {
  const shifts = [{ id: 'a', cleanerId: 'c1', start: '08:00', end: '10:00', status: 'assigned' }];
  it('löytää saman siivoojan päällekkäisen vuoron', () => {
    expect(findConflict(shifts, 'c1', { id: 'b', start: '09:00', end: '09:30' })?.id).toBe('a');
  });
  it('ei välitä muiden siivoojien vuoroista', () => {
    expect(findConflict(shifts, 'c2', { id: 'b', start: '09:00', end: '09:30' })).toBeNull();
  });
});

describe('durationHours', () => {
  it('laskee keston tunteina', () => {
    expect(durationHours({ start: '16:30', end: '19:00' })).toBe(2.5);
  });
});

describe('validateShift', () => {
  it('hyväksyy kelvollisen vuoron', () => {
    expect(validateShift({ siteId: 's1', start: '08:00', end: '10:00' })).toEqual([]);
  });
  it('hylkää vuoron, jonka loppu on ennen alkua', () => {
    expect(validateShift({ siteId: 's1', start: '10:00', end: '08:00' })).toHaveLength(1);
  });
});

import { findScheduleIssue, hoursToday, weeklyLoad, TRAVEL_BUFFER_MIN } from './schedule.js';

describe('findScheduleIssue – siirtymäaika', () => {
  const sites = [
    { id: 'e', area: 'Espoo' },
    { id: 'e2', area: 'Espoo' },
    { id: 'v', area: 'Vantaa' },
  ];
  const existing = [{ id: 'a', cleanerId: 'c1', siteId: 'v', start: '08:00', end: '10:00', status: 'assigned' }];

  it('estää, jos eri alueelle jää alle puskurin verran aikaa', () => {
    const issue = findScheduleIssue(existing, 'c1', { id: 'b', siteId: 'e', start: '10:15', end: '11:00' }, sites);
    expect(issue).toMatchObject({ type: 'travel', fromArea: 'Vantaa', toArea: 'Espoo' });
  });

  it('sallii, kun aikaa on vähintään puskurin verran', () => {
    const start = `10:${String(TRAVEL_BUFFER_MIN).padStart(2, '0')}`;
    expect(findScheduleIssue(existing, 'c1', { id: 'b', siteId: 'e', start, end: '11:30' }, sites)).toBeNull();
  });

  it('saman alueen peräkkäiset vuorot käyvät ilman puskuria', () => {
    const espoo = [{ ...existing[0], siteId: 'e' }];
    expect(findScheduleIssue(espoo, 'c1', { id: 'b', siteId: 'e2', start: '10:00', end: '11:00' }, sites)).toBeNull();
  });

  it('päällekkäisyys raportoidaan ennen siirtymäaikaa', () => {
    expect(findScheduleIssue(existing, 'c1', { id: 'b', siteId: 'e', start: '09:00', end: '11:00' }, sites).type).toBe('overlap');
  });

  it('peruttu vuoro ei estä', () => {
    const cancelled = [{ ...existing[0], status: 'cancelled' }];
    expect(findScheduleIssue(cancelled, 'c1', { id: 'b', siteId: 'v', start: '09:00', end: '09:30' }, sites)).toBeNull();
  });
});

describe('kuormitus', () => {
  const shifts = [
    { id: 'a', cleanerId: 'c1', start: '08:00', end: '10:00', status: 'assigned' },
    { id: 'b', cleanerId: 'c1', start: '12:00', end: '13:00', status: 'cancelled' },
  ];
  it('perutut vuorot eivät kerrytä tunteja', () => {
    expect(hoursToday(shifts, 'c1')).toBe(2);
  });
  it('laskee tason viikkomaksimiin nähden', () => {
    expect(weeklyLoad({ id: 'c1', weeklyHoursBooked: 20, weeklyMaxHours: 37.5 }, shifts).level).toBe('ok');
    expect(weeklyLoad({ id: 'c1', weeklyHoursBooked: 30, weeklyMaxHours: 37.5 }, shifts).level).toBe('high');
    expect(weeklyLoad({ id: 'c1', weeklyHoursBooked: 36, weeklyMaxHours: 37.5 }, shifts)).toMatchObject({ level: 'full', remaining: 0 });
  });
});
