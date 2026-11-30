import { describe, it, expect } from 'vitest';
import { fromMinutes, shiftPhase, lateShifts, GRACE_MIN } from './clock.js';
import { createSeedState } from '../data/seed.js';

const shift = { cleanerId: 'c1', start: '08:00', end: '10:00', status: 'assigned', checkIn: '08:02' };

describe('fromMinutes', () => {
  it('muotoilee minuutit kellonajaksi', () => {
    expect(fromMinutes(5 * 60 + 5)).toBe('05:05');
  });
});

describe('shiftPhase', () => {
  it('tulossa ennen alkua', () => expect(shiftPhase(shift, '07:30')).toBe('upcoming'));
  it('käynnissä kirjautumisen jälkeen', () => expect(shiftPhase(shift, '09:00')).toBe('inProgress'));
  it('tehty lopun jälkeen', () => expect(shiftPhase(shift, '10:00')).toBe('completed'));

  it('myöhästyminen vasta armonajan jälkeen', () => {
    const noShow = { ...shift, checkIn: null };
    expect(shiftPhase(noShow, `08:0${GRACE_MIN - 1}`)).toBe('upcoming');
    expect(shiftPhase(noShow, `08:${GRACE_MIN}`)).toBe('late');
  });

  it('myöhässä kirjautuva on myöhässä kunnes kirjautuu', () => {
    const lateArrival = { ...shift, checkIn: '08:25' };
    expect(shiftPhase(lateArrival, '08:15')).toBe('late');
    expect(shiftPhase(lateArrival, '08:25')).toBe('inProgress');
  });

  it('avoin ja peruttu vuoro eivät ole myöhässä', () => {
    expect(shiftPhase({ ...shift, cleanerId: null, checkIn: null }, '09:00')).toBe('open');
    expect(shiftPhase({ ...shift, status: 'cancelled', checkIn: null }, '09:00')).toBe('cancelled');
  });
});

describe('lateShifts siemendatalla', () => {
  it('Mikko ei kirjaudu aamuvuoroon → varoitus klo 07:15', () => {
    expect(lateShifts(createSeedState().shifts, '07:15').map((s) => s.id)).toEqual(['sh3']);
  });
  it('Hanna myöhästyy illalla, varoitus poistuu kun hän kirjautuu', () => {
    const { shifts } = createSeedState();
    expect(lateShifts(shifts, '17:15').map((s) => s.id)).toContain('sh10');
    expect(lateShifts(shifts, '17:30').map((s) => s.id)).not.toContain('sh10');
  });
});
