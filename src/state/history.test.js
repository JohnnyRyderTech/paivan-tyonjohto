import { describe, it, expect } from 'vitest';
import { undoable, initHistory } from './history.js';

const counter = (state, action) => {
  if (action.type === 'INC') return { n: state.n + 1 };
  if (action.type === 'RESET') return { n: 0 };
  return state;
};

describe('undoable', () => {
  const reducer = undoable(counter, 3);

  it('kumoaa viimeisimmän muutoksen', () => {
    let h = reducer(initHistory({ n: 0 }), { type: 'INC' });
    h = reducer(h, { type: 'INC' });
    h = reducer(h, { type: 'UNDO' });
    expect(h.present.n).toBe(1);
  });

  it('ei tallenna historiaan toimintoa, joka ei muuttanut mitään', () => {
    const h = reducer(initHistory({ n: 0 }), { type: 'UNKNOWN' });
    expect(h.past).toHaveLength(0);
  });

  it('kumoaminen tyhjällä historialla ei tee mitään', () => {
    const start = initHistory({ n: 5 });
    expect(reducer(start, { type: 'UNDO' })).toBe(start);
  });

  it('rajoittaa historian pituuden', () => {
    let h = initHistory({ n: 0 });
    for (let i = 0; i < 10; i++) h = reducer(h, { type: 'INC' });
    expect(h.past).toHaveLength(3);
  });

  it('palautus tyhjentää historian', () => {
    let h = reducer(initHistory({ n: 0 }), { type: 'INC' });
    h = reducer(h, { type: 'RESET' });
    expect(h.past).toHaveLength(0);
  });
});
