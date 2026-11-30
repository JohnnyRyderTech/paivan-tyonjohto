import { useState } from 'react';

const KEY = 'paivan-tyonjohto:guide-open';

function readOpen() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved !== null) return saved === '1';
  } catch { /* ohitetaan */ }
  // oletus: auki isolla näytöllä, kiinni puhelimessa
  return typeof window === 'undefined' || window.matchMedia?.('(min-width: 760px)').matches !== false;
}

const STEPS = [
  <>Merkitse <em>Aino Esimerkki</em> sairaaksi. Kello on 05:00, joten kaikki hänen vuoronsa aukeavat.</>,
  <>Klikkaa punaista vuoroa rivillä <em>Ilman tekijää</em> ja valitse sijainen. Perustelut ja pisteet näkyvät.</>,
  <>Merkitse <em>Leena Kuvitelma</em> sairaaksi: varastolle ei löydy ketään. Eskaloi, niin saat yhteystiedot ja viestiluonnoksen.</>,
  <>Paina <em>▶ Toista</em> tai siirrä kelloa: klo 07:10 Mikon vuoro muuttuu varoitukseksi ⚠, koska hän ei ole kirjautunut.</>,
  <>Kokeile sairastumista kesken päivän (esim. klo 12), vuoron siirtoa ja asiakkaan perumaa.</>,
  <>Klikkaa siivoojan nimeä (kuormitus) tai vuoron paneelissa kohteen nimeä (osoite, Google Maps, kulkuohjeet). Väärä klikkaus? <em>↶ Kumoa</em> tai Ctrl+Z.</>,
];

export default function DemoGuide() {
  const [open, setOpen] = useState(readOpen);

  function onToggle(e) {
    setOpen(e.currentTarget.open);
    try { localStorage.setItem(KEY, e.currentTarget.open ? '1' : '0'); } catch { /* ohitetaan */ }
  }

  return (
    <details className="guide" open={open} onToggle={onToggle}>
      <summary>
        <span className="guide-title">Kokeile näin</span>
        <span className="muted small">6 askelta · n. 3 min</span>
      </summary>
      <ol className="guide-steps">
        {STEPS.map((step, i) => <li key={i}><span>{step}</span></li>)}
      </ol>
    </details>
  );
}
