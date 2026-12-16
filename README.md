# BRAM lab

Speeltuin voor bewegende typografie. Eén motor, thema's zijn instellingen.

## Structuur

```
index.html          overzicht (#), thema's (#<id>) en lab (#lab)
engine/bram.js      de motor: canvas, 6 modi, interactie, geluid, poster, remix
themes/themes.js    alle thema's en experimenten als data
experimenten/<naam>/ losse werken met hun eigen code (bijv. in-beweging = BRAM 3.0)
IDEEEN.md           lessen per experiment en de backlog
engine/i18n.js      alle teksten in NL, IT en EN (één plek)
engine/poster.js    postermaker: layouts Affiche, Tentoonstelling, Vers, Detail; formaten 4:5, 9:16, A3
fonts/              zelf gehoste open lettertypes (OFL.txt); geen verzoeken naar Google
```

## Cache-busting

Voor elke commit: `python3 tools/stamp_versions.py`. Dat zet `?v=<hash>` achter alle lokale scripts en stijlen in `index.html` en `experimenten/in-beweging/index.html`, zodat browsers na een update meteen de nieuwe bestanden laden. De naamsite-build doet dit zelf.

## Talen

Elke tekst staat in `engine/i18n.js` met `nl`, `it` en `en`. In HTML koppel je met `data-i18n="sleutel"` (tekst) of `data-i18n-attr="aria-label=sleutel"` (attributen). Thema-namen en -beschrijvingen mogen `{ nl, it, en }` zijn. De taal volgt de browser en wordt onthouden na een keuze.

## Huisletter Jungka

Jungka is commercieel en staat **niet** in deze repository: een openbare site heeft er een webfont-licentie voor nodig. Met licentie: woff2-bestanden in `fonts/` en `BRAND.enabled = true` in `engine/poster.js`.

Twee soorten inhoud:
- **Thema** = instellingen voor de motor. Snel te maken in het Lab.
- **Experiment** = een eigen werk met eigen code en beelden. Map in `experimenten/`, regel in `EXPERIMENTS` in `themes/themes.js`.

Een nieuwe versie van een experiment is een **aanvulling**, geen vervanging: bestaande scènes blijven, en teksten (infovenster, beschrijving op het overzicht, vertalingen) worden bijgewerkt naar het geheel.

## Nieuw thema toevoegen

1. Open `/#lab`, stel woord, lettertype, paletten, modi en tempo in.
2. Klik **Kopieer code**.
3. Plak het object in `themes/themes.js`, pas `id`, `name` en `desc` aan.
4. Commit → Cloudflare Pages zet het automatisch online op `/#<id>`.

## Thema-velden

| veld | betekenis |
|---|---|
| `id` | adres van de pagina, kleine letters en koppeltekens |
| `word` | het woord (max 14 tekens) |
| `font` | elke Google Font-naam |
| `duration` | seconden per modus |
| `modes` | `deeltjes`, `echo`, `raster`, `stuiter`, `glitch`, `confetti` |
| `palettes` | lijst van `[achtergrond, tekst, accent, extra]` |

## Nieuwe modus toevoegen

Voeg in `engine/bram.js` een object toe aan `ALL` met `name`, `init()`, `draw()` en `click(x, y)`, en zet de id in `MODE_IDS`. Elk thema kan hem daarna gebruiken.

## Naamsites
Het experiment *In beweging* werkt met elk woord. `naamsites/<naam>/config.js` bepaalt woord, scènes, dichtregels (acrostichon per taal) en naamgebonden teksten; `python3 tools/build-naamsite.py <naam> <uitvoermap>` bouwt daar een zelfstandige site van (noindex, eigen CNAME).
- Zonder configuratie blijft het gewoon BRAM met alle vijftien scènes.
- Woordonafhankelijk: Sonar (tekent de zee zelf als het woord geen BRAM is), Mobiel, Sneltrein, Rozet, Zwerm, Vers, Speeldoos, Drukpers, Kosmos.
- Beeldscènes (Lucht, Pluis, Turbo, Vloed, Riviera, Nachttuin) hebben beelden met de naam erin nodig.
- Eerste naamsite: RAFAELA → rafaelavandenboom.com (repo BrammmIT/rafaela).

## Kopstuk (experimenten/kopstuk/)

Brams experiment met zijn portret (11 scènes, versie 12). `kop.js`, `index.html`, `style.css` volgen Brams zip; onze aanvullingen staan in
`aanvullingen.js` (vertaaltabel `L()` met de Nederlandse tekst als sleutel, taalkeuze, BramSound, fotomodus + A3-poster) en in
kleine `L()`-verpakkingen in `kop.js`. Teksten die Bram rechtstreeks schrijft (scènes 6–11) worden automatisch vertaald:
`KX()` hangt aan `fillText`/`strokeText`/`measureText` van het hoofdcanvas en aan titel/tip/teller (exacte sleutel of patroon in `KOP_RX`).
Nieuwe tekst van Bram = alleen een regel in `KOP_LT`/`KOP_RX` erbij. Basis voor de volgende 3-way merge: `bronnen/kopstuk-12/`.
