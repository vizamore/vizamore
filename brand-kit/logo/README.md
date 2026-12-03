# Logo

The Vizamore mark is a location pin with a flight path round it:

- **The pin:** a Sky Blue arc on top and a Deep Sea V below, the letter of the name. Ring and arms share one stroke weight and both arms are exact tangents to the ring, so the outline runs ring into arm on both sides.
- **The flight path:** a swoosh sweeps in from behind on the left, crosses in front of the pin and climbs to the right. A gap of constant width cuts the pin around it, so both ends of the arc and the tops of the V are trimmed along the same curve.
- **The plane:** a minimal airliner on the swoosh's heading. The swoosh stops just short of its tail with a round end.

The wordmark is "Vizamore" in Nunito Bold with a capital V, converted to outlines so no font is needed. Open `kit-preview.html` to see every file in this folder at once.

## Files

```
logo/
├── vizamore-logo-primary.svg            ← horizontal lockup, full colour, for light backgrounds
├── vizamore-logo-reversed.svg           ← for Deep Sea backgrounds
├── vizamore-logo-reversed-sky.svg       ← for Sky Blue backgrounds (white swoosh and plane: no coral on sky)
├── vizamore-logo-mono-deepsea.svg       ← one colour, Deep Sea
├── vizamore-logo-mono-white.svg         ← one colour, Snowy White
├── vizamore-logo-stacked.svg            ← mark above wordmark (+ -reversed, -mono-deepsea, -mono-white)
├── vizamore-wordmark.svg                ← wordmark only (+ -white)
├── vizamore-mark.svg                    ← mark only (+ -reversed, -reversed-sky, -mono-deepsea, -mono-white)
├── vizamore-app-icon.svg                ← Deep Sea rounded tile, for app stores and social avatars
├── vizamore-app-icon-light.svg          ← Snowy White rounded tile
├── favicon.svg / favicon.ico            ← the mark fitted edge to edge; .ico holds 16, 32 and 48 px
├── png/                                 ← PNG exports of everything above
├── kit-preview.html                     ← visual overview of the kit
└── src/                                 ← generators (see "Rebuilding")
```

### PNG sizes

| Files | Sizes (px) |
|---|---|
| Lockups and wordmarks | 512, 1024, 2048 wide |
| Marks | 512, 1024, 2048 square |
| App icons | 180 (Apple touch), 192 (PWA), 512, 1024 |
| Favicon | 16, 32, 48, 180, 192, 512 |

## Colours

| Version | Arc | V | Swoosh | Plane | Wordmark | Use on |
|---|---|---|---|---|---|---|
| Primary | Sky Blue `#0593C6` | Deep Sea `#0A1E2B` | Coral `#FD614B` | Coral | Deep Sea | Snowy White, light photos |
| Reversed | Sky Blue to Sky-300 `#82C9E3` gradient | Snowy White | Snowy White | Coral | Snowy White | Deep Sea |
| Reversed sky | Snowy White | Deep Sea | Snowy White | Snowy White | Snowy White | Sky Blue |
| Mono Deep Sea | Deep Sea | Deep Sea | Deep Sea | Deep Sea | Deep Sea | One-colour print, stamps, embroidery |
| Mono white | Snowy White | Snowy White | Snowy White | Snowy White | Snowy White | Dark photos, single-colour reverse |

## Rules

- **Clear space:** at least the height of the wordmark's lowercase letters (its x-height, the height of the "z") on all sides.
- **Minimum size:** 24px tall on screen, 10mm in print. Below that, use the mark only. The pin reads down to 16px, but the swoosh and plane need 32px or more to show.
- **Approved backgrounds:** Snowy White, Sky Blue, Deep Sea, or calm areas of photography with a Deep Sea overlay.
- **Don't:** recolour it outside the palette, put coral next to Sky Blue, stretch it, add effects (shadow, glow, outline), place it on coral, re-typeset the wordmark (Charm included), or rearrange the arc, V, swoosh and plane.

## Rebuilding

The marks are generated from one set of geometry, so changes stay consistent across every file. From this folder, with the `logo-studio` server running (`.claude/launch.json`):

1. `node src/build-kit.js` rebuilds every SVG in this folder.
2. Open `http://localhost:5179/src/export.html` to re-render the PNGs into `png/`.
3. `node src/make-ico.js` repacks `favicon.ico`.

`src/flight.js` holds the mark geometry: values measured from `src/reference/flight-reference.png` (with `src/reference/measure.html`) and regularised into exact circles, tangent lines and ellipses. Run on its own (`node src/flight.js`) it also rebuilds the colour studies in `flight/`. `src/wordmark.html` regenerates `src/wordmark.json`, the Nunito Bold outlines, from `src/fonts/Nunito-Bold.ttf` (SIL Open Font License).

`concepts/`, `iterations/`, `variations/`, `symbols/`, `symbols-travel/`, `swoosh/`, `orbit/` and `flight/` are the design exploration that led to the final mark, viewable with `preview.html?set=<folder>`. They're kept for reference and aren't part of the kit.
