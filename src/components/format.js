// Pienet näyttömuotoilut käyttöliittymälle.
export const fmtHours = (h) => h.toLocaleString('fi-FI', { maximumFractionDigits: 1 });

export const STATUS_LABEL = {
  assigned: 'Kunnossa',
  unassigned: 'Ilman tekijää',
  escalated: 'Ilmoita asiakkaalle',
  done: 'Valmis',
  cancelled: 'Peruttu',
};

const PHASE_LABEL = {
  upcoming: 'Tulossa',
  inProgress: 'Käynnissä',
  completed: 'Tehty',
  late: 'Ei aloitettu',
};

export function statusLabel(shift) {
  if (shift.status === 'escalated' && shift.customerNotified) return 'Asiakkaalle ilmoitettu';
  return STATUS_LABEL[shift.status];
}

/** Näytettävä tila: täytetyille vuoroille kellon mukainen vaihe, muille status. */
export function phaseLabel(shift, phase) {
  return PHASE_LABEL[phase] ?? statusLabel(shift);
}

/** CSS-luokan pääte merkille. */
export function badgeKind(shift, phase) {
  if (phase === 'late') return 'late';
  if (phase === 'inProgress') return 'progress';
  if (phase === 'completed') return 'done';
  return shift.status;
}
