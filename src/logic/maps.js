// Google Maps -linkit (Maps URLs -rajapinta, ei vaadi API-avainta).
// https://developers.google.com/maps/documentation/urls/get-started

const BASE = 'https://www.google.com/maps';

/** Avaa osoitteen kartalla. */
export function mapsSearchUrl(address) {
  return `${BASE}/search/?api=1&query=${encodeURIComponent(address)}`;
}

/** Avaa reittiohjeet osoitteeseen käyttäjän nykyisestä sijainnista. */
export function mapsDirectionsUrl(address) {
  return `${BASE}/dir/?api=1&destination=${encodeURIComponent(address)}`;
}
