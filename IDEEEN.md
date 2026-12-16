# Ideeën en lessen

Levend document. Wat we leren van elk experiment, en wat we daarna willen bouwen.

## Wat BRAM 3.0 ("In beweging") beter doet dan de eerste motor

| Les | In BRAM 3.0 | Wat het oplevert |
|---|---|---|
| **Materiaal** | Letters zijn objecten: ballon, vacht, chroom, gelei | Tastbaar, je wilt het aanraken |
| **Eén werkwoord per scène** | "Houd ingedrukt voor turbo", "Tik om een golf te maken" | Direct duidelijk wat je moet doen |
| **Een wereld, niet alleen een kleur** | Horizon, zee, ruimte, drukpers | Elke scène heeft een eigen sfeer |
| **Spelelement** | Pluis: letters vangen met score | Mensen blijven langer |
| **Geluid** | Toon per letter, klank per scène | Feedback die je voelt |
| **Iets meenemen** | Poster opslaan | Deelbaar, verspreidt zichzelf |
| **Remix** | Varianten zonder nieuwe code | Eindeloos zonder extra werk |

**Kernles:** een scène = **materiaal + mechaniek + wereld**. De eerste motor had alleen *vorm + kleur*.

Al overgenomen in de motor: geluid, poster opslaan, remix.

## Wat BRAM 4.0 daar aan toevoegt

| Les | In BRAM 4.0 | Wat het oplevert |
|---|---|---|
| **Plaats** | Riviera: BRAM als rotskust met dorpjes, van dag naar nacht te slepen | Persoonlijk en lokaal: dit is Sanremo |
| **Taal als materiaal** | Vers: elke letter begint een dichtregel, tik voor een nieuw vers | Typografie wordt betekenis, niet alleen vorm |
| **Maken in plaats van kijken** | Speeldoos: ritme maken op vier ringen, één per letter | Bezoeker wordt maker, en blijft daardoor |
| **Ontdekken** | Nachttuin: met licht het beeld vrijschilderen | Beloning voor nieuwsgierigheid |
| **Volgorde** | De sterkste, meest persoonlijke scène opent | De eerste seconde verkoopt het geheel |

**Kernles:** van *spelen met* BRAM naar *maken met* BRAM. De beste scènes laten de bezoeker iets eigens achterlaten: een vers, een ritme, een beeld.

## Geluid

Twee lagen (`engine/sound.js`): **synthese** voor elke tik (eigen instrument, toonladder en positie per scène, nooit twee keer gelijk) en **opnames** voor sfeer en karakter (ElevenLabs, in `experimenten/in-beweging/sounds/`). Een opname vervangt de synthese zodra hij in `SAMPLES` staat; ontbreekt hij, dan klinkt de synthese.
Opnames zijn bewerkt tot naadloze loops van 18 s (2 s gelijkvermogen-overvloei) en op gelijk niveau gebracht.

## Typografische modi (thema's)

Thema's krijgen typografie zelf als onderwerp. Zes voorstellen, geschetst op 13-12-2026:
- **Metamorfose** ✔ live als eigen thema: 15 tijdperken van 113 tot 2016, met per tijdperk een weetje (NL/IT/EN) en de vrije letter waarin het getoond wordt. Geen automatische wissel; na 15 s stilte een rondleiding.
- **Spatiëring** ✔ live als eigen thema: de motor meet de witruimte per letterpaar en spatieert optisch; jij sleept, hij oordeelt.
- ~~**Adem**~~ — herbouwd (14 dec 2026) als *Adem op glas*: ademen (vasthouden of microfoon) laat het glas beslaan, een verborgen BRAM in handschrift (Pacifico) verschijnt op 'vet' glas; zelf schrijven laat ook vet achter; druppels; optrekken in ±6 s. Eerste versie (variabele letter) vond Bram nietszeggend.
- ~~**Proefblad**~~ — gebouwd (14 dec 2026): mode `proefblad`, bladert door de 15 TYPO_ERAS; hulplijnen + maten in em, breedtekaders, witruimte bij aanwijzen, tekenset en waterval met pangram NL/IT/EN; liggend in twee kolommen.
- ~~**Zwitsers raster**~~ — gebouwd (14 dec 2026): mode `zwitsers`, levende Zwitserse affiche; raster 4×8 / 8×6 verschijnt rond de cursor (nummers + maten), stroken springen op de maat, ringen à la musica viva, tekstkolommen NL/IT/EN, slepen klikt vast, 4 composities. Let op: noem geen variabele `C` in een mode (dat is het palet).
- ~~**Kalligram**~~ — gebouwd (15 dec 2026): mode `kalligram`; een gedicht (NL/IT/EN) zwermt binnen en landt in leesvolgorde in de lettervorm van het woord, uitgevuld per stroke (staand: twee regels). Bewegen = woorden wijken, vasthouden = zwerm om de vinger, tik = volgende taal.

## Backlog

Gesorteerd op hefboom (impact per uur werk).

### 1. Materiaal-pijplijn (grootste hefboom)
Per thema letter-afbeeldingen genereren met AI (bijvoorbeeld via Magnific), wit wegfilteren zoals BRAM 3.0 doet, en de motor laat elke modus met die sprites werken in plaats van met een lettertype.
→ Thema = woord + **materiaal** + mechaniek + wereld. Dit is ook de brug naar de showcase: klantnaam in klantmateriaal.

### 2. Postermaker (eerste showcase-product)
**Status:** eerste versie live. Downloadknop maakt een Affiche in A3 (2480×3508, JPEG) met scènenaam, plaats, datum en editienummer per bezoeker. Layouts Tentoonstelling, Vers en Detail en formaten 4:5 en 9:16 staan in `engine/poster.js` klaar voor later.
Volgende stap: eigen naam invoeren in plaats van BRAM.
Bezoeker typt een naam, kiest een scène, speelt, en slaat een poster op. Voor Altura: een cadeau en een visitekaartje in één.
Vers en Speeldoos laten zien dat het ook *eigen inhoud* kan zijn: een acrostichon op je eigen naam, een ritme van je eigen letters.

### 2b. Delen van wat je maakt
Een vers of speeldoos-ritme opslaan in de link (#vers-3-1-5-0), zodat je het kunt doorsturen en de ander precies jouw versie ziet.

### 3. Nieuwe mechanieken (werken op het eigen domein, niet in de claude.ai-preview)
- ~~**Kantelen**~~ — gebouwd (15 dec 2026): thema `kantelen`, letters als knikkers die je met kantelen (of de muis / een vastgehouden vinger) in hun eigen kuiltje rolt, met tijd en beste tijd. De sensor zit in de engine (`TILT`): vonken en Stuiter vallen nu ook mee met de kanteling. iOS vraagt toestemming bij de eerste tik.
- **Stem:** BRAM reageert op geluid of je stem (microfoon, met toestemming).
- ~~**Typemachine**~~ — gebouwd (16 dec 2026): knop **Aa** op het podium; eigen woord (max. 14 tekens) loopt live door het thema, staat in de link (`#thema/WOORD`, deelbaar) en op de poster (ook in de bestandsnaam).

### 4. Context
- **Tijd van de dag:** het thema volgt het uur in Sanremo, van ochtendlicht tot nacht.
- **Seizoen:** zomer-Riviera, winter-sneeuw, carnaval in februari.

### 5. Spel
- **Letters vangen** met ranglijst per dag.
- **Woordbouwer:** sleep losse letters tot een woord.

### 6. Kleine verbeteringen
- Scène-miniaturen als navigatie (zoals BRAM 3.0).
- Delen-knop met een directe link naar thema en modus.
- Kosmos sneller op oudere telefoons (minder stippen bij een kleine schermbreedte).
