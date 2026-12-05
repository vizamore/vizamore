# Vizamore chibi travellers

100 animated chibi characters for marketing, print and presentations, drawn in the Vizamore palette (Sky, Snowy White, Coral spark, Deep Sea ink).

The website and staff portal don't use them (since December 2026); see `../../guidelines/05-imagery-icons-illustration.md` for where they do belong.

- `svg/`: one self-contained SVG per character (`vz-chibi-<no>-<activity>.svg`), transparent background, soft ground shadow.
- `manifest.json`: number, file, label and group for every character.
- `contact-sheet.html`: all 100 on one page (open it through a local server).

| No. | Group |
|---|---|
| 001–014 | Blonde traveller |
| 015–028 | Hijabi traveller |
| 029–042 | Emirati traveller (kandoora, ghutra and agal) |
| 043–054 | Business traveller (suit) |
| 055–064 | Families with kids |
| 065–078 | Couples |
| 079–100 | World travellers |

## Motion
Each file has its own CSS animation: breathing, blinking, a gentle head sway, waving or lifted arms, and prop effects (steam, confetti, a floating plane, twinkles). Delays are offset per character so a crowd never moves in sync. Everything stops under `prefers-reduced-motion: reduce`.

Animation runs when the SVG is used as `<img src>`, as a CSS `background-image`, or inlined. It does not run in tools that rasterise SVGs (Figma import, most email clients).

```html
<img src="/illustrations/vz-chibi-031-passport-in-hand.svg" alt="" aria-hidden="true" loading="lazy" width="280" height="312">
```
