# Päivän työnjohto – minidemo

Selaimessa toimiva minidemo siivousyrityksen työnjohtajalle: päivän vuorojen hallinta ja
**sairastumisten paikkaus sijaisehdotuksilla**.

> Kaikki data on keksittyä (puhelinnumerot 040 000 0xxx, sähköpostit .example-verkkotunnusta, katuosoitteet keksittyjä). Demo ei käsittele oikeita henkilötietoja eikä ole yhteydessä mihinkään oikeaan järjestelmään.

**Demo:** https://siivousyritysdemo.netlify.app  
**Lähdekoodi:** https://github.com/JohnnyRyderTech/paivan-tyonjohto

## Selostus

### Ongelma
Siivousyrityksen työnjohtajan aamu voi muuttua yhdellä viestillä: joku sairastuu, ja hänen kohteilleen pitää löytää tekijä ennen kuin asiakas huomaa. Sijaista etsiessä pitää muistaa monta asiaa yhtä aikaa: kuka on vapaana, kuka ehtii kohteesta toiseen, kenellä on avain ja kenen viikkotunnit eivät ylity. Tein työnjohtajalle päivänäkymän, jossa tämä hoituu muutamalla klikkauksella.

### Tärkeimmät valinnat
- **Yksi työnkulku ja sen poikkeukset.** Siivooja sairastuu (koko päivän tai tietystä kellonajasta alkaen) → avoimille vuoroille ehdotetaan sijaiset → jos ketään ei löydy, vuoro eskaloidaan ja asiakkaalle saa valmiin viestiluonnoksen yhteystietoineen.
- **Järjestelmä ehdottaa, työnjohtaja päättää.** Ehdottomat ehdot karsivat (ei päällekkäisyyttä, 30 min siirtymä eri alueiden välillä, viikkotuntiraja), ja pisteytys järjestää (tuntee kohteen tai avain hallussa, sama alue, kevyt päivä). Jokaisen ehdotuksen perustelut ja syy, miksi muita ei ehdoteta, näkyvät. Näin ehdotukseen voi luottaa tai sen voi perustellusti ohittaa.
- **Päivä etenee.** Simuloitu kello näyttää päivän kulun ja varoittaa, jos tekijä ei ole aloittanut vuoroaan 10 minuutin kuluessa. Lisäksi mukana ovat asiakkaan peruma, kuormitusmittari, aikajana siivoojittain ja kumoa-toiminto kiireessä tehtyihin virheisiin.
- **Tekniikka.** React + Vite ilman taustapalvelinta, data selaimen localStoragessa. Demo aukeaa heti eikä vaadi tunnuksia. Säännöt ovat puhtaina funktioina erillään käyttöliittymästä ja kaikki tilamuutokset yhdessä reducerissa, joten logiikka on helppo testata ja siirtää myöhemmin palvelimelle.
- **Myös puhelimessa.** Vuoron tiedot aukeavat alhaalta liukuvaan paneeliin.
- Kaikki data on keksittyä.

### Testaus
- 58 automaattista yksikkötestiä (Vitest): aikataululogiikka (päällekkäisyys, siirtymäaika, kuormitus), sijaisten järjestys ja poissulkeminen, kellon tilat, kaikki tilamuutokset ja kumoaminen.
- Testit käyvät läpi myös demon ohjeen skenaariot esimerkkidatalla, joten ohjeessa luvattu toimii.
- Käyttöliittymä on tarkistettu käsin ja kuvakaappauksin työpöytä-, tabletti- ja puhelinkoossa.

### Keskeneräistä
- Ei taustapalvelinta eikä kirjautumista: tiedot ovat vain omassa selaimessa. Seuraava askel olisi REST API, tietokanta ja roolit (työnjohtaja, siivooja).
- Siivoojan kirjautuminen vuoroon on simuloitu, ja siivoojan oma mobiilinäkymä puuttuu.
- Siirtymäaika on karkea aluetason sääntö, ei oikeita matka-aikoja.
- Yksi päivä kerrallaan: viikkosuunnittelu ja toistuvat vuorot puuttuvat.
- Viestit eivät lähde järjestelmästä, vaan ne kopioidaan tai avataan sähköpostiohjelmaan.
- Selaimessa ajettavat end-to-end-testit puuttuvat.


## Mitä demolla voi tehdä

1. **Pääpolku:** näe päivän vuorot, lisää uusi vuoro ja siirrä vuoro toiselle. Päällekkäisyydet ja liian lyhyet siirtymät estetään.
2. **Poikkeus:** merkitse siivooja sairaaksi → hänen vuoronsa jäävät *ilman tekijää* →
   valitse vuoro → järjestelmä ehdottaa sijaiset paremmuusjärjestyksessä perusteluineen → valitse sijainen.
3. **Jos sopivaa sijaista ei ole:** eskaloi vuoro → asiakkaan yhteystiedot ja muokattava viestiluonnos
   (kopioi tai avaa sähköpostissa) → merkitse asiakkaalle ilmoitetuksi.
4. **Asiakkaan peruma:** perutun vuoron aika ja tunnit vapautuvat, ja tekijä voi ottaa muita vuoroja.
5. **Kuormitus:** jokaisella siivoojalla on viikon tuntimittari. Nimeä klikkaamalla aukeaa tietoikkuna
   (kuormitus, päivän vuorot, tutut kohteet, yhteystiedot).
6. **Simuloitu kello:** liukusäädin, ±15 min ja ▶ Toista. Vuorot näyttävät tilansa kellonajan mukaan
   (tulossa, käynnissä, tehty). Jos tekijä ei ole kirjautunut 10 minuutin kuluessa vuoron alusta,
   näkyy varoitus ⚠: soita, merkitse aloitetuksi tai avaa vuoro sijaiselle.
7. **Sairastuminen kesken päivän:** "sairas klo 12 alkaen" avaa vain sen jälkeen alkavat vuorot.
   Ikkuna näyttää esikatselun aukeavista ja hänelle jäävistä vuoroista ennen vahvistusta.
8. **Aikajana siivoojittain:** rivi per siivooja, vuorot palkkeina, nykyhetken viiva ja oma rivi avoimille vuoroille.
   Näkymää voi vaihtaa listaan.
9. **Kohteen tiedot:** vuoron paneelista (tai siivoojan tutuista kohteista) aukeaa kohteen ikkuna:
   osoite ja pikalinkit Google Mapsiin (kartta ja reittiohjeet), yhteyshenkilö, kulkuohjeet,
   päivän vuorot kohteessa ja kohteen tuntevat siivoojat.
10. **Kumoa** (painike tai Ctrl+Z) peruu enintään 20 viimeisintä toimintoa. **Palauta demodata** palauttaa lähtötilanteen.

## Käynnistys

Vaatii Node.js 20+.

```bash
npm install
npm run dev      # kehityspalvelin, http://localhost:5173
npm test         # yksikkötestit (Vitest)
npm run build    # tuotantoversio kansioon dist/
```

## Rakenne

```
src/
  data/seed.js            keksitty esimerkkidata (siivoojat, kohteet, vuorot)
  logic/schedule.js       aikalaskenta, päällekkäisyys, validointi
  logic/substitutes.js    sijaisehdotusten säännöt ja pisteytys
  logic/messages.js       viestiluonnos asiakkaalle eskaloinnissa
  logic/maps.js           Google Maps -linkit (Maps URLs, ei API-avainta)
  logic/clock.js          simuloitu kello ja vuoron vaihe (tulossa / käynnissä / tehty / ei aloitettu)
  logic/*.test.js         yksikkötestit
  state/reducer.js        kaikki tilamuutokset (sairastuminen, sijainen/siirto, eskalointi)
  state/reducer.test.js   työnkulkutestit siemendatalla (koko poikkeuspolku)
  state/history.js        kumoamistoiminto (reducer-kääre, enintään 20 askelta)
  state/useDemoState.js   React-hook + localStorage-tallennus
  storage/storage.js      localStorage turvallisesti (try/catch)
  components/             käyttöliittymäkomponentit
docs/SELOSTUS.md          palautettava lyhyt selostus
```

## Sijaisehdotusten säännöt

| Tyyppi | Sääntö |
|---|---|
| Ehdoton | Ei poissa / sairaana |
| Ehdoton | Ei päällekkäistä vuoroa |
| Ehdoton | Siirtymäaika: eri alueiden kohteiden väliin vähintään 30 min |
| Ehdoton | Viikkotuntiraja ei ylity |
| +3 p | Tuntee kohteen (avain hallussa) |
| +2 p | Sama alue kuin kohteella |
| +1 p | Kevyt päivä (alle 3 h vuoroja) |

## Julkaisu

Netlify: yhdistä GitHub-repo, build-komento `npm run build`, julkaisukansio `dist` (määritelty `netlify.toml`:ssa).
