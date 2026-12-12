# BRAM lab

Speeltuin voor bewegende typografie. Eén motor, thema's zijn instellingen.

## Structuur

```
index.html          overzicht (#), thema's (#<id>) en lab (#lab)
engine/bram.js      de motor: canvas, 6 modi, interactie
themes/themes.js    alle thema's als data
```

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
