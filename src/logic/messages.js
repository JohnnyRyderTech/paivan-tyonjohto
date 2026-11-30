// Viestiluonnokset. Työnjohtaja voi muokata luonnosta ennen kopiointia.

export function formatDate(date = new Date()) {
  return date.toLocaleDateString('fi-FI', { weekday: 'long', day: 'numeric', month: 'numeric' });
}

/** Luonnos asiakkaalle, kun vuorolle ei löydy tekijää. */
export function customerEscalationMessage({ site, shift, date = new Date() }) {
  const firstName = site.contact?.name?.split(' ')[0] ?? '';
  return [
    `Hei ${firstName},`.trim(),
    '',
    `pahoittelemme: ${formatDate(date)} klo ${shift.start}–${shift.end} sovittu siivous kohteessa ${site.name} ` +
      'ei valitettavasti toteudu henkilökunnan äkillisen sairastumisen vuoksi.',
    '',
    'Ehdotamme korvaavaa siivousta seuraavalle mahdolliselle ajalle. Sopiiko se teille, vai toivotteko jotain muuta ajankohtaa?',
    '',
    'Ystävällisin terveisin',
    'Työnjohto, Demo Siivous Oy',
  ].join('\n');
}
