import { useState } from 'react';
import { customerEscalationMessage } from '../logic/messages.js';

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false; // esim. ei https-yhteyttä → käyttäjä kopioi itse
  }
}

// Eskaloidun vuoron käsittely: asiakkaan yhteystiedot + muokattava viestiluonnos.
export default function EscalationPanel({ site, shift, onNotified }) {
  const [draft, setDraft] = useState(() => customerEscalationMessage({ site, shift }));
  const [copied, setCopied] = useState(null);
  const contact = site.contact;
  const mailto = `mailto:${contact.email}?subject=${encodeURIComponent(`Siivous ${shift.start}–${shift.end}: ${site.name}`)}&body=${encodeURIComponent(draft)}`;

  async function handleCopy() {
    setCopied((await copyText(draft)) ? 'ok' : 'fail');
    setTimeout(() => setCopied(null), 2500);
  }

  return (
    <div className="escalation">
      <div className="contact">
        <strong>{contact.name}</strong>
        <span className="muted small">{site.customer}</span>
        <a className="small" href={`tel:${contact.phone.replace(/\s/g, '')}`}>{contact.phone}</a>
        <a className="small" href={`mailto:${contact.email}`}>{contact.email}</a>
      </div>

      <label className="small muted" htmlFor="escalation-draft">Viestiluonnos (muokattavissa)</label>
      <textarea id="escalation-draft" rows={9} value={draft} onChange={(e) => setDraft(e.target.value)} />

      <div className="button-row">
        <button className="btn btn-small" onClick={handleCopy}>
          {copied === 'ok' ? 'Kopioitu ✓' : 'Kopioi viesti'}
        </button>
        <a className="btn btn-small btn-ghost" href={mailto}>Avaa sähköpostissa</a>
        {shift.customerNotified ? (
          <span className="badge badge-assigned">Asiakkaalle ilmoitettu</span>
        ) : (
          <button className="btn btn-small btn-ghost" onClick={onNotified}>Merkitse ilmoitetuksi</button>
        )}
      </div>
      {copied === 'fail' && <p className="small errors">Kopiointi ei onnistunut. Valitse teksti ja kopioi se itse.</p>}
    </div>
  );
}
