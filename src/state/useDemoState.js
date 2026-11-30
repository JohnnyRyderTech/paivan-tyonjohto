import { useEffect, useReducer } from 'react';
import { reducer } from './reducer.js';
import { initHistory, undoable } from './history.js';
import { createSeedState } from '../data/seed.js';
import { loadState, saveState } from '../storage/storage.js';

const historyReducer = undoable(reducer);

/** Palauttaa [tila, dispatch, voikoKumota]. Vain nykyinen tila tallennetaan selaimeen. */
export function useDemoState() {
  const [history, dispatch] = useReducer(historyReducer, null, () => initHistory(loadState() ?? createSeedState()));

  useEffect(() => {
    saveState(history.present);
  }, [history.present]);

  return [history.present, dispatch, history.past.length > 0];
}
