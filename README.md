# BRAM lab

Speeltuin voor bewegende typografie. Eén motor, thema's zijn instellingen.

## Structuur

```
index.html          overzicht (#), thema's (#<id>) en lab (#lab)
engine/bram.js      de motor: canvas, 6 modi, interactie, geluid, poster, remix
themes/themes.js    alle thema's en experimenten als data
experimenten/<naam>/ losse werken met hun eigen code (bijv. in-beweging = BRAM 3.0)
IDEEEN.md           lessen per experiment en de backlog
```

Twee soorten inhoud:
- **Thema** = instellingen voor de motor. Snel te maken in het Lab.
- **Experiment** = een eigen werk met eigen code en beelden. Map in `experimenten/`, regel in `EXPERIMENTS` in `themes/themes.js`.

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
