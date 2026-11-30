# Selostus – Päivän työnjohto -minidemo

**Demo:** https://siivousyritysdemo.netlify.app  
**Lähdekoodi:** https://github.com/JohnnyRyderTech/paivan-tyonjohto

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
