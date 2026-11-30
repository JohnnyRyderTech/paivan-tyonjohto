import { describe, it, expect } from 'vitest';
import { customerEscalationMessage } from './messages.js';

describe('customerEscalationMessage', () => {
  const site = { name: 'Varasto Logistiikka', contact: { name: 'Lauri Logistiikka' } };
  const shift = { start: '05:30', end: '08:00' };
  const text = customerEscalationMessage({ site, shift, date: new Date(2026, 11, 3) });

  it('puhuttelee yhteyshenkilöä etunimellä', () => {
    expect(text.startsWith('Hei Lauri,')).toBe(true);
  });
  it('sisältää kohteen ja kellonajan', () => {
    expect(text).toContain('Varasto Logistiikka');
    expect(text).toContain('05:30–08:00');
  });
});
