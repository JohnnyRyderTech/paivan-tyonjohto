// localStorage-tallennus. Kääritty try/catchiin: yksityinen selaustila tai täysi
// tallennustila ei saa kaataa demoa, jolloin demo toimii vain muistissa.

const KEY = 'paivan-tyonjohto:v5';

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* ei tallennusta, demo jatkaa muistissa */
  }
}

export function clearState() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ohitetaan */
  }
}
