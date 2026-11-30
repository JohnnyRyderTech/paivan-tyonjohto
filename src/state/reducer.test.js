// Työnkulkutestit: koko sovelluksen tilamuutokset siemendatalla.
import { describe, it, expect } from 'vitest';
import { reducer } from './reducer.js';
import { createSeedState } from '../data/seed.js';
import { suggestSubstitutes } from '../logic/substitutes.js';

const shiftById = (state, id) => state.shifts.find((s) => s.id === id);

describe('MARK_SICK (poikkeus)', () => {
  it('avaa vain sairastuneen vuorot ja muistaa alkuperäisen tekijän', () => {
    const state = reducer(createSeedState(), { type: 'MARK_SICK', cleanerId: 'c1' });
    const open = state.shifts.filter((s) => s.status === 'unassigned');
    expect(open.map((s) => s.id).sort()).toEqual(['sh1', 'sh2']);
    expect(open.every((s) => s.cleanerId === null && s.originalCleanerId === 'c1')).toBe(true);
    expect(state.cleaners.find((c) => c.id === 'c1').status).toBe('sick');
    expect(state.log).toHaveLength(1);
  });

  it('ei muuta muiden siivoojien vuoroja', () => {
    const before = createSeedState();
    const after = reducer(before, { type: 'MARK_SICK', cleanerId: 'c1' });
    expect(shiftById(after, 'sh3')).toEqual(shiftById(before, 'sh3'));
  });
});

describe('ASSIGN (sijainen ja siirto)', () => {
  it('sijainen täyttää avoimen vuoron', () => {
    let state = reducer(createSeedState(), { type: 'MARK_SICK', cleanerId: 'c1' });
    state = reducer(state, { type: 'ASSIGN', shiftId: 'sh1', cleanerId: 'c4' });
    expect(shiftById(state, 'sh1')).toMatchObject({ cleanerId: 'c4', status: 'assigned' });
    expect(state.log[0].message).toMatch(/Sijainen/);
  });

  it('siirtää täytetyn vuoron toiselle', () => {
    const state = reducer(createSeedState(), { type: 'ASSIGN', shiftId: 'sh4', cleanerId: 'c4' });
    expect(shiftById(state, 'sh4').cleanerId).toBe('c4');
    expect(state.log[0].message).toMatch(/Siirretty/);
  });

  it('estää päällekkäisen määräyksen', () => {
    // c2:lla on vuoro 07:00–09:30, sh1 on 06:00–08:00
    const state = reducer(createSeedState(), { type: 'ASSIGN', shiftId: 'sh1', cleanerId: 'c2' });
    expect(shiftById(state, 'sh1').cleanerId).toBe('c1');
    expect(state.log[0].message).toMatch(/päällekkäinen/);
  });

  it('estää määräämisen sairaalle', () => {
    let state = reducer(createSeedState(), { type: 'MARK_SICK', cleanerId: 'c4' });
    state = reducer(state, { type: 'ASSIGN', shiftId: 'sh4', cleanerId: 'c4' });
    expect(shiftById(state, 'sh4').cleanerId).toBe('c2');
  });
});

describe('Demon ohjeen skenaariot siemendatalla', () => {
  it('Aino sairastuu → molemmille vuoroille löytyy sijainen, kohteen tunteva ensin', () => {
    const state = reducer(createSeedState(), { type: 'MARK_SICK', cleanerId: 'c1' });
    const morning = suggestSubstitutes(shiftById(state, 'sh1'), state).candidates;
    const evening = suggestSubstitutes(shiftById(state, 'sh2'), state).candidates;
    expect(morning[0].cleaner.id).toBe('c4'); // Juha tuntee Kivikallion
    expect(evening[0].cleaner.id).toBe('c2'); // Mikko tuntee päiväkodin, sama alue
  });

  it('Leena sairastuu → varaston aamuvuorolle ei ole sijaista → eskalointi', () => {
    let state = reducer(createSeedState(), { type: 'MARK_SICK', cleanerId: 'c5' });
    const { candidates, excluded } = suggestSubstitutes(shiftById(state, 'sh8'), state);
    expect(candidates).toHaveLength(0);
    // syinä sekä päällekkäisyyksiä että täysiä viikkotunteja
    const reasons = excluded.flatMap((e) => e.blockers).join(' ');
    expect(reasons).toMatch(/Päällekkäinen/);
    expect(reasons).toMatch(/Viikkotunnit/);

    state = reducer(state, { type: 'ESCALATE', shiftId: 'sh8' });
    expect(shiftById(state, 'sh8').status).toBe('escalated');
  });
});

describe('ADD_SHIFT ja RESET', () => {
  it('ei lisää virheellistä vuoroa', () => {
    const before = createSeedState();
    const after = reducer(before, { type: 'ADD_SHIFT', shift: { siteId: 's1', start: '10:00', end: '09:00' } });
    expect(after.shifts).toHaveLength(before.shifts.length);
  });

  it('lisää kelvollisen vuoron ilman tekijää avoimeksi', () => {
    const state = reducer(createSeedState(), { type: 'ADD_SHIFT', shift: { siteId: 's3', cleanerId: null, start: '20:00', end: '21:00' } });
    expect(state.shifts.at(-1).status).toBe('unassigned');
  });

  it('palauttaa lähtötilanteen', () => {
    let state = reducer(createSeedState(), { type: 'MARK_SICK', cleanerId: 'c1' });
    state = reducer(state, { type: 'RESET' });
    expect(state).toEqual(createSeedState());
  });
});

describe('CANCEL_SHIFT (asiakkaan peruma)', () => {
  it('merkitsee vuoron perutuksi ja vapauttaa tekijän ajan', () => {
    const state = reducer(createSeedState(), { type: 'CANCEL_SHIFT', shiftId: 'sh3' }); // Mikko 07:00–09:30
    expect(shiftById(state, 'sh3').status).toBe('cancelled');
    // Mikon aamu vapautui, joten hän käy nyt Ainon aamuvuoron (06:00–08:00) sijaiseksi
    const sick = reducer(state, { type: 'MARK_SICK', cleanerId: 'c1' });
    const ids = suggestSubstitutes(shiftById(sick, 'sh1'), sick).candidates.map((c) => c.cleaner.id);
    expect(ids).toContain('c2');
  });

  it('sairastuminen ei avaa perutun vuoron uudelleen', () => {
    let state = reducer(createSeedState(), { type: 'CANCEL_SHIFT', shiftId: 'sh1' });
    state = reducer(state, { type: 'MARK_SICK', cleanerId: 'c1' });
    expect(shiftById(state, 'sh1').status).toBe('cancelled');
  });

  it('perutulle vuorolle ei voi määrätä tekijää', () => {
    const cancelled = reducer(createSeedState(), { type: 'CANCEL_SHIFT', shiftId: 'sh4' });
    expect(reducer(cancelled, { type: 'ASSIGN', shiftId: 'sh4', cleanerId: 'c4' })).toBe(cancelled);
  });
});

describe('MARK_NOTIFIED', () => {
  it('toimii vain eskaloidulle vuorolle', () => {
    const seed = createSeedState();
    expect(reducer(seed, { type: 'MARK_NOTIFIED', shiftId: 'sh8' })).toBe(seed);

    let state = reducer(seed, { type: 'MARK_SICK', cleanerId: 'c5' });
    state = reducer(state, { type: 'ESCALATE', shiftId: 'sh8' });
    state = reducer(state, { type: 'MARK_NOTIFIED', shiftId: 'sh8' });
    expect(shiftById(state, 'sh8').customerNotified).toBe(true);
    expect(state.log[0].message).toMatch(/Lauri Logistiikka/);
  });
});

describe('Sairastuminen kesken päivän', () => {
  it('vain sairastumisajan jälkeen alkavat vuorot aukeavat', () => {
    // Mikko: 07:00 kuntosali, 12:00 päiväkoti, 14:30 ravintola
    const state = reducer(createSeedState(), { type: 'MARK_SICK', cleanerId: 'c2', from: '12:00' });
    expect(shiftById(state, 'sh3')).toMatchObject({ cleanerId: 'c2', status: 'assigned' });
    expect(shiftById(state, 'sh4').status).toBe('unassigned');
    expect(shiftById(state, 'sh11').status).toBe('unassigned');
    expect(state.cleaners.find((c) => c.id === 'c2')).toMatchObject({ status: 'sick', sickFrom: '12:00' });
    expect(state.log[0].message).toMatch(/klo 12:00 alkaen, 2 vuoroa/);
  });
});

describe('Aloittamaton vuoro', () => {
  it('UNASSIGN avaa vuoron sijaiselle ja muistaa alkuperäisen tekijän', () => {
    const state = reducer(createSeedState(), { type: 'UNASSIGN', shiftId: 'sh3' });
    expect(shiftById(state, 'sh3')).toMatchObject({ cleanerId: null, originalCleanerId: 'c2', status: 'unassigned' });
  });

  it('CHECK_IN kirjaa vuoron aloitetuksi', () => {
    const state = reducer(createSeedState(), { type: 'CHECK_IN', shiftId: 'sh3', time: '07:20' });
    expect(shiftById(state, 'sh3').checkIn).toBe('07:20');
  });

  it('jo alkaneelle vuorolle valittu sijainen kirjautuu valintahetkellä', () => {
    let state = reducer(createSeedState(), { type: 'UNASSIGN', shiftId: 'sh3' });
    state = reducer(state, { type: 'ASSIGN', shiftId: 'sh3', cleanerId: 'c7', now: '07:20' });
    expect(shiftById(state, 'sh3')).toMatchObject({ cleanerId: 'c7', checkIn: '07:20' });
  });

  it('etukäteen valittu sijainen kirjautuu vuoron alkuun', () => {
    let state = reducer(createSeedState(), { type: 'MARK_SICK', cleanerId: 'c1' });
    state = reducer(state, { type: 'ASSIGN', shiftId: 'sh2', cleanerId: 'c2', now: '05:00' });
    expect(shiftById(state, 'sh2').checkIn).toBe('16:30');
  });
});
