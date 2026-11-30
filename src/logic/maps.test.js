import { describe, it, expect } from 'vitest';
import { mapsSearchUrl, mapsDirectionsUrl } from './maps.js';

describe('Google Maps -linkit', () => {
  const address = 'Esimerkkitie 12, 02150 Espoo';

  it('hakulinkki koodaa osoitteen turvallisesti', () => {
    expect(mapsSearchUrl(address)).toBe(
      'https://www.google.com/maps/search/?api=1&query=Esimerkkitie%2012%2C%2002150%20Espoo',
    );
  });

  it('reittilinkki käyttää osoitetta määränpäänä', () => {
    expect(mapsDirectionsUrl(address)).toContain('/maps/dir/?api=1&destination=Esimerkkitie%2012');
  });

  it('erikoismerkit eivät riko linkkiä', () => {
    expect(mapsSearchUrl('Ääkkös & tie 1')).toContain('%C3%84%C3%A4kk%C3%B6s%20%26%20tie%201');
  });
});
