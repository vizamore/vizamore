# Logo

The Vizamore mark is a location pin drawn as three parts:

- **The V:** the bottom of the pin is a Deep Sea V, the letter of the name. Its right arm rises higher than the left.
- **The arrow:** the top of the pin is a Sky Blue arc that sweeps over from the left like a flight path.
- **The plus:** the arrow's head on the right is a Coral plus, the one coral spark in the logo.

The wordmark is "vizamore" in lowercase Nunito Bold, converted to outlines so no font is needed. Open `kit-preview.html` to see every file in this folder at once.

## Files

```
logo/
├── vizamore-logo-primary.svg            ← horizontal lockup, full colour, for light backgrounds
├── vizamore-logo-reversed.svg           ← for Deep Sea backgrounds
├── vizamore-logo-reversed-sky.svg       ← for Sky Blue backgrounds (white plus: no coral on sky)
├── vizamore-logo-mono-deepsea.svg       ← one colour, Deep Sea
├── vizamore-logo-mono-white.svg         ← one colour, Snowy White
├── vizamore-logo-stacked.svg            ← mark above wordmark (+ -reversed, -mono-deepsea, -mono-white)
├── vizamore-wordmark.svg                ← wordmark only (+ -white)
├── vizamore-mark.svg                    ← mark only (+ -reversed, -reversed-sky, -mono-deepsea, -mono-white)
├── vizamore-app-icon.svg                ← Deep Sea rounded tile, for app stores and social avatars
├── vizamore-app-icon-light.svg          ← Snowy White rounded tile
├── favicon.svg / favicon.ico            ← tight-cropped mark; .ico holds 16, 32 and 48 px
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

| Version | Arc | V | Plus | Wordmark | Use on |
|---|---|---|---|---|---|
| Primary | Sky Blue `#0593C6` | Deep Sea `#0A1E2B` | Coral `#FD614B` | Deep Sea | Snowy White, light photos |
| Reversed | Sky-400 `#44AED4` | Snowy White | Coral | Snowy White | Deep Sea |
| Reversed sky | Snowy White | Deep Sea | Snowy White | Snowy White | Sky Blue |
| Mono Deep Sea | Deep Sea | Deep Sea | Deep Sea | Deep Sea | One-colour print, stamps, embroidery |
| Mono white | Snowy White | Snowy White | Snowy White | Snowy White | Dark photos, single-colour reverse |

## Rules

- **Clear space:** at least the height of the wordmark's lowercase "v" on all sides.
- **Minimum size:** 24px tall on screen, 10mm in print. Below that, use the mark only. The mark holds up down to 16px (favicon).
- **Approved backgrounds:** Snowy White, Sky Blue, Deep Sea, or calm areas of photography with a Deep Sea overlay.
- **Don't:** recolour it outside the palette, put coral next to Sky Blue, stretch it, add effects (shadow, glow, outline), place it on coral, re-typeset the wordmark (Charm included), or rearrange the arc, V and plus.

## Rebuilding

The marks are generated from one set of geometry, so changes stay consistent across every file. From this folder, with the `logo-studio` server running (`.claude/launch.json`):

1. `node src/build-kit.js` rebuilds every SVG in this folder.
2. Open `http://localhost:5179/src/export.html` to re-render the PNGs into `png/`.
3. `node src/make-ico.js` repacks `favicon.ico`.

`src/variations.js` holds the mark geometry (`BASE`) and rebuilds the style explorations in `variations/` when run as `node src/variations.js variations`. `src/wordmark.html` regenerates `src/wordmark.json`, the Nunito Bold outlines, from `src/fonts/Nunito-Bold.ttf` (SIL Open Font License).

`concepts/`, `iterations/`, `variations/` and `preview.html` are the design exploration that led to the final mark. They're kept for reference and aren't part of the kit.
