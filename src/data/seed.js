// KAIKKI DATA ON KEKSITTYÄ. Ei oikeita henkilöitä, asiakkaita tai osoitteita.
// Puhelinnumerot ovat kuviteltuja (040 000 0xxx) ja sähköpostit varattua .example-verkkotunnusta.
// Katuosoitteet ovat keksittyjä; postinumerot oikeilta alueilta, joten kartta näyttää oikean alueen.
// Ajat ovat "HH:MM"-muodossa ja koskevat demon "tätä päivää".
//
// Data on rakennettu niin, että demossa näkyy luontevasti eri tilanteita:
//  - Aino sairastuu → molemmille vuoroille löytyy sijainen (eri perustein)
//  - Leena sairastuu → Vantaan varaston aamuvuorolle ei löydy ketään → eskalointi
//  - "Miksi muita ei ehdoteta?" näyttää päällekkäisyyksiä, täysiä viikkotunteja ja siirtymäajan
//    (Pekka ei ehdi Vantaalta Espoon päiväkotiin 15 minuutissa)

export const seedCleaners = [
  // weeklyHoursBooked = muina päivinä jo varatut tunnit tällä viikolla
  { id: 'c1', name: 'Aino Esimerkki', phone: '040 000 0001', area: 'Espoo', weeklyMaxHours: 37.5, weeklyHoursBooked: 28, knownSiteIds: ['s1', 's2'], status: 'active' },
  { id: 'c2', name: 'Mikko Malli', phone: '040 000 0002', area: 'Espoo', weeklyMaxHours: 37.5, weeklyHoursBooked: 20, knownSiteIds: ['s2', 's3', 's8'], status: 'active' },
  { id: 'c3', name: 'Sara Testinen', phone: '040 000 0003', area: 'Helsinki', weeklyMaxHours: 30, weeklyHoursBooked: 24, knownSiteIds: ['s4', 's5'], status: 'active' },
  { id: 'c4', name: 'Juha Demola', phone: '040 000 0004', area: 'Helsinki', weeklyMaxHours: 37.5, weeklyHoursBooked: 33.5, knownSiteIds: ['s1', 's4'], status: 'active' },
  { id: 'c5', name: 'Leena Kuvitelma', phone: '040 000 0005', area: 'Vantaa', weeklyMaxHours: 25, weeklyHoursBooked: 22, knownSiteIds: ['s6'], status: 'active' },
  { id: 'c6', name: 'Pekka Prototyyppi', phone: '040 000 0006', area: 'Vantaa', weeklyMaxHours: 37.5, weeklyHoursBooked: 30, knownSiteIds: ['s6', 's9'], status: 'active' },
  { id: 'c7', name: 'Hanna Harjoitus', phone: '040 000 0007', area: 'Helsinki', weeklyMaxHours: 20, weeklyHoursBooked: 15, knownSiteIds: ['s5', 's7'], status: 'active' },
];

export const seedSites = [
  { id: 's1', name: 'Toimisto Kivikallio', short: 'Kivikallio', customer: 'Kivikallio Oy', area: 'Espoo', keyRequired: true,
    address: 'Esimerkkitie 12, 02150 Espoo',
    notes: 'Avain avainkaapissa, lokero 3. Hälytin pois sisääntulon vieressä.',
    contact: { name: 'Kaisa Kivikallio', phone: '040 000 0101', email: 'kaisa@kivikallio.example' } },
  { id: 's2', name: 'Päiväkoti Satukallio', short: 'Satukallio', customer: 'Esimerkkikaupunki', area: 'Espoo', keyRequired: true,
    address: 'Mallikuja 4, 02230 Espoo',
    notes: 'Siivous lasten lähdettyä. Avain hoitajalta tai avainkaapista.',
    contact: { name: 'Päivi Päiväkoti', phone: '040 000 0102', email: 'satukallio@esimerkkikaupunki.example' } },
  { id: 's3', name: 'Kuntosali Voima', short: 'Kuntosali Voima', customer: 'Voima Fitness Oy', area: 'Espoo', keyRequired: false,
    address: 'Testikatu 8, 02600 Espoo',
    notes: 'Auki 24/7, sisään jäsenovesta työntekijäkoodilla.',
    contact: { name: 'Ville Voima', phone: '040 000 0103', email: 'ville@voimafitness.example' } },
  { id: 's4', name: 'Hammasklinikka Hymy', short: 'Klinikka Hymy', customer: 'Hymy Klinikat Oy', area: 'Helsinki', keyRequired: true,
    address: 'Demokatu 21, 00100 Helsinki',
    notes: 'Hoitohuoneet desinfioidaan ohjeen mukaan. Avain vastaanotosta.',
    contact: { name: 'Heli Hymy', phone: '040 000 0104', email: 'heli@hymyklinikat.example' } },
  { id: 's5', name: 'Porraskäytävät, As Oy Tammi', short: 'As Oy Tammi', customer: 'As Oy Tammi', area: 'Helsinki', keyRequired: false,
    address: 'Kuvitelmantie 5, 00560 Helsinki',
    notes: 'Kolme porrasta, aloitus A-rapusta. Ulko-oven koodi työnjohdolta.',
    contact: { name: 'Tapio Isännöitsijä', phone: '040 000 0105', email: 'isannointi@tammi.example' } },
  { id: 's6', name: 'Varasto Logistiikka', short: 'Varasto', customer: 'Logistiikka Demo Oy', area: 'Vantaa', keyRequired: true,
    address: 'Prototyypintie 30, 01510 Vantaa',
    notes: 'Ilmoittaudu porttikopilla. Turvakengät pakolliset.',
    contact: { name: 'Lauri Logistiikka', phone: '040 000 0106', email: 'lauri@logistiikkademo.example' } },
  { id: 's7', name: 'Koulun liikuntasali', short: 'Liikuntasali', customer: 'Esimerkkikaupunki', area: 'Helsinki', keyRequired: false,
    address: 'Harjoituskuja 2, 00930 Helsinki',
    notes: 'Sisään huoltoovesta koulun takapihalta.',
    contact: { name: 'Kalle Koulu', phone: '040 000 0107', email: 'liikuntasali@esimerkkikaupunki.example' } },
  { id: 's8', name: 'Ravintola Lounasaika', short: 'Lounasaika', customer: 'Lounasaika Oy', area: 'Espoo', keyRequired: true,
    address: 'Esimerkkiraitti 7, 02100 Espoo',
    notes: 'Keittiö siivotaan lounaan jälkeen. Avain ravintolapäälliköltä.',
    contact: { name: 'Riikka Ravintola', phone: '040 000 0108', email: 'riikka@lounasaika.example' } },
  { id: 's9', name: 'Kauppakeskus Kehä', short: 'Kauppakeskus Kehä', customer: 'Kehä Kiinteistöt Oy', area: 'Vantaa', keyRequired: true,
    address: 'Demotie 1, 01300 Vantaa',
    notes: 'Siivous ennen liikkeiden aukeamista. Kulku lastauslaiturin kautta.',
    contact: { name: 'Kerttu Kehä', phone: '040 000 0109', email: 'kerttu@kehakiinteistot.example' } },
];

// status: 'assigned' | 'unassigned' | 'escalated' | 'done' | 'cancelled'
// checkIn: simuloitu kirjautumisaika vuoroon. null = ei kirjaudu (Mikko unohtaa aamulla),
//          Hanna kirjautuu 25 min myöhässä. Näkyvät varoituksina, kun simuloitu kello etenee.
// Tyypillinen siivouspäivä: toimistot ja liikkeet ennen aukeamista, päiväkodit ja koulut sulkemisen jälkeen.
export const seedShifts = [
  { id: 'sh9',  siteId: 's9', cleanerId: 'c6', start: '05:00', end: '08:30', status: 'assigned', checkIn: '05:02' },
  { id: 'sh8',  siteId: 's6', cleanerId: 'c5', start: '05:30', end: '08:00', status: 'assigned', checkIn: '05:28' },
  { id: 'sh1',  siteId: 's1', cleanerId: 'c1', start: '06:00', end: '08:00', status: 'assigned', checkIn: '05:57' },
  { id: 'sh5',  siteId: 's4', cleanerId: 'c3', start: '06:30', end: '08:30', status: 'assigned', checkIn: '06:31' },
  { id: 'sh3',  siteId: 's3', cleanerId: 'c2', start: '07:00', end: '09:30', status: 'assigned', checkIn: null },
  { id: 'sh6',  siteId: 's5', cleanerId: 'c3', start: '09:00', end: '12:00', status: 'assigned', checkIn: '09:04' },
  { id: 'sh4',  siteId: 's2', cleanerId: 'c2', start: '12:00', end: '14:00', status: 'assigned', checkIn: '11:58' },
  { id: 'sh11', siteId: 's8', cleanerId: 'c2', start: '14:30', end: '16:00', status: 'assigned', checkIn: '14:30' },
  { id: 'sh12', siteId: 's9', cleanerId: 'c6', start: '15:00', end: '16:15', status: 'assigned', checkIn: '15:05' },
  { id: 'sh2',  siteId: 's2', cleanerId: 'c1', start: '16:30', end: '19:00', status: 'assigned', checkIn: '16:27' },
  { id: 'sh7',  siteId: 's1', cleanerId: 'c4', start: '17:00', end: '19:00', status: 'assigned', checkIn: '16:58' },
  { id: 'sh10', siteId: 's7', cleanerId: 'c7', start: '17:00', end: '20:00', status: 'assigned', checkIn: '17:25' },
];

export function createSeedState() {
  // structuredClone, jotta siemendata ei muutu sovelluksen käytössä
  return structuredClone({
    cleaners: seedCleaners,
    sites: seedSites,
    shifts: seedShifts,
    log: [],
  });
}
