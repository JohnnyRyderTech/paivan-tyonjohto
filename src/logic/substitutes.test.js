import { describe, it, expect } from 'vitest';
import { suggestSubstitutes } from './substitutes.js';

const sites = [{ id: 's1', name: 'Testikohde', area: 'Espoo', keyRequired: true }];
const base = { area: 'Espoo', weeklyMaxHours: 37.5, weeklyHoursBooked: 10, knownSiteIds: [], status: 'active' };

describe('suggestSubstitutes', () => {
  const openShift = { id: 'x', siteId: 's1', cleanerId: null, originalCleanerId: 'sick', start: '08:00', end: '10:00' };

  it('järjestää kohteen tuntevan siivoojan ensimmäiseksi', () => {
    const cleaners = [
      { ...base, id: 'a', name: 'A' },
      { ...base, id: 'b', name: 'B', knownSiteIds: ['s1'] },
    ];
    const { candidates } = suggestSubstitutes(openShift, { cleaners, sites, shifts: [] });
    expect(candidates[0].cleaner.id).toBe('b');
  });

  it('sulkee pois siivoojan, jolla on päällekkäinen vuoro', () => {
    const cleaners = [{ ...base, id: 'a', name: 'A' }];
    const shifts = [{ id: 'y', cleanerId: 'a', siteId: 's1', start: '09:00', end: '11:00', status: 'assigned' }];
    const { candidates, excluded } = suggestSubstitutes(openShift, { cleaners, sites, shifts });
    expect(candidates).toHaveLength(0);
    expect(excluded[0].blockers[0]).toMatch(/Päällekkäinen/);
  });

  it('sulkee pois siivoojan, jonka viikkotunnit ylittyisivät', () => {
    const cleaners = [{ ...base, id: 'a', name: 'A', weeklyHoursBooked: 37 }];
    const { candidates } = suggestSubstitutes(openShift, { cleaners, sites, shifts: [] });
    expect(candidates).toHaveLength(0);
  });

  it('ei ehdota sairastunutta itseään eikä poissaolevia', () => {
    const cleaners = [
      { ...base, id: 'sick', name: 'Sairas' },
      { ...base, id: 'away', name: 'Poissa', status: 'sick' },
    ];
    const { candidates } = suggestSubstitutes(openShift, { cleaners, sites, shifts: [] });
    expect(candidates).toHaveLength(0);
  });
});

describe('suggestSubstitutes – vuoron siirto', () => {
  it('ei ehdota vuoron nykyistä tekijää', () => {
    const assigned = { id: 'x', siteId: 's1', cleanerId: 'a', start: '08:00', end: '10:00', status: 'assigned' };
    const cleaners = [
      { ...base, id: 'a', name: 'A' },
      { ...base, id: 'b', name: 'B' },
    ];
    const { candidates } = suggestSubstitutes(assigned, { cleaners, sites, shifts: [assigned] });
    expect(candidates.map((c) => c.cleaner.id)).toEqual(['b']);
  });
});
