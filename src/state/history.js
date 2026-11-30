// Kumoamistoiminto: kääre, joka pitää muistissa aiemmat tilat.
// { present, past } – past[0] on edellinen tila.

export const UNDO_LIMIT = 20;

export function initHistory(present) {
  return { present, past: [] };
}

export function undoable(reducer, limit = UNDO_LIMIT) {
  return function historyReducer(history, action) {
    if (action.type === 'UNDO') {
      if (history.past.length === 0) return history;
      const [previous, ...rest] = history.past;
      return { present: previous, past: rest };
    }

    const next = reducer(history.present, action);
    if (next === history.present) return history; // ei muutosta → ei historiaan
    if (action.type === 'RESET') return initHistory(next); // palautus tyhjentää historian

    return { present: next, past: [history.present, ...history.past].slice(0, limit) };
  };
}
