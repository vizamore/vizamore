# Vizamore: Color

## Brand colors

| Role | Name | HEX | RGB | Use |
|---|---|---|---|---|
| Primary | **Sky Blue** | `#0593C6` | 5, 147, 198 | The brand: large fills, sky bands, icons, the focus ring, the logo's arc |
| Primary | **Snowy White** | `#FEFDFE` | 254, 253, 254 | Cards, the hero frame, text on dark and on sky |
| Accent | **Coral Red** | `#FD614B` | 253, 97, 75 | The suitcase colour: enquiry buttons and a few things that must catch the eye |
| Ink | **Deep Sea** | `#0A1E2B` | 10, 30, 43 | All text and headings, the footer, dark buttons. Used in place of black |

> Never change these four values. Use the tints and shades below when you need lighter or darker variations.

The idea behind the palette: Vizamore is an airport terminal seen through its glass wall. The sky outside is the brand, the white frames and cards are the wall and what floats in front of it, and coral is the traveller's suitcase, the one warm thing in a cool scene.

### Print values (approximate, so confirm with a printed proof)

| Name | CMYK (approx.) | Nearest Pantone (verify with swatch book) |
|---|---|---|
| Sky Blue | C 83 M 26 Y 0 K 0 | ~ Pantone 7461 C / 2192 C |
| Coral Red | C 0 M 72 Y 68 K 0 | ~ Pantone 171 C / Warm Red C |
| Deep Sea | C 90 M 60 Y 40 K 70 | ~ Pantone 5463 C |
| Snowy White | Paper white (no ink) | n/a |

## Proportion: 45 / 45 / 10

```
█████████████████████████████████████████████  45%  Snowy White (+ white cards and frames)
█████████████████████████████████████████████  45%  Sky Blue family (+ the sky-50 ground)
██████████                                     ≤10% Coral Red
```

- **Snowy White and Sky Blue share the layout equally.** Across a page, a post or a print piece, aim for roughly as much blue as white. Neither should take over.
- **On the website the ground is sky.** The public site sits on Sky Tint (sky-50) with slow sky-family light behind it; white cards, the white hero frame and white sheets float in front. That is the 45/45 split in practice. The staff portal and documents sit on Snowy White.
- **Sky Blue counts across the whole family:** sky-50/100 grounds and bands, sky-500 fills, sky-600/700 sections, icons, links and primary buttons. Deep Sea text doesn't count toward it.
- **Text on blue:** use Snowy White text on sky-600 or darker for body copy (4.6:1 and up). On sky-500 `#0593C6`, white is for headlines 24px+ only; use Deep Sea for smaller text there (4.9:1).
- **Coral stays under 10%,** and on most screens far less (see the Suitcase Rule).

## The Suitcase Rule (coral)

Coral marks the way to enquire.

- **Filled coral buttons are for enquiry actions only:** "Get info", "Get visa info", "Get flight info" and the like. Always Deep Sea text on coral (5.7:1), with a soft coral glow under the button. One per screen.
- **Beyond that, coral is rare and only where attention is the point:** the home hero's accent word, unread message counts and the saved heart.
- **Everything else is Sky:** icons, icon chips, dots, route stops, edges and accent words. Coral is never used for body text, decoration or errors.

## Color roles

The website names each step by its job.

| Role | Token | Job |
|---|---|---|
| **Brand Sky** | sky-500 `#0593C6` | Large brand fills, the focus ring, list markers, icon tint. Not a text colour on white |
| **Action Sky** | sky-600 `#067EAA` | Primary buttons with white labels (4.6:1), chart series, the "in progress" status cell |
| **Ink Sky** | sky-700 `#07698E` | Links, accent words, secondary and ghost button labels, the primary hover, selected glass pills |
| **Deep Sky** | sky-800 `#085472` | Link hover, primary pressed, the dark end of a sky band |
| **Haze, Mist, Wash, Tint** | sky-300, 200, 100, 50 | The public page ground (Tint), tinted bands (Wash), panel gradients, selection, the info status cell |
| **Coral** | coral-500 `#FD614B` | Enquiry buttons |
| **Lit Coral** | coral-400 `#FE8978` | Enquiry button hover |
| **Hero Coral** | coral-700 `#C34230` | The hero accent word in light mode (4.9:1 on the sky ground) |
| **Snowy White** | `#FEFDFE` | Cards, frames, text on Deep Sea and on sky fills |
| **Deep Sea** | `#0A1E2B` | All body text and headings (16.8:1), dark buttons, the footer |

## Full scales

`500` is always the brand value. Contrast ratios are measured against Snowy White.

### Sky
| Step | HEX | Contrast on white | Typical use |
|---|---|---|---|
| 50  | `#EEF7FB` | n/a | The public site's ground, info banners |
| 100 | `#DAEFF6` | n/a | Tinted bands, hover backgrounds, selected rows |
| 200 | `#B4DFEE` | n/a | Brand dividers, decorative strokes |
| 300 | `#82C9E3` | n/a | Illustration, links on dark backgrounds |
| 400 | `#44AED4` | 2.5:1 | Illustration; primary button on dark backgrounds |
| **500** | **`#0593C6`** | **3.5:1** | **Brand fill, icons, large text (24px+, or 19px+ bold) only** |
| 600 | `#067EAA` | 4.5:1 ✅ AA | Primary button fill (white label) |
| 700 | `#07698E` | 6.1:1 ✅ AA | Links, accent words, selected pills |
| 800 | `#085472` | 8.2:1 ✅ AAA | Link hover, text on sky-50 |
| 900 | `#093F56` | 11.1:1 ✅ AAA | Dark brand sections |

### Coral
| Step | HEX | Contrast on white | Typical use |
|---|---|---|---|
| 50  | `#FFF4F2` | n/a | Faint warm wash; rare |
| 100 | `#FFE7E4` | n/a | Rare |
| 200 | `#FED0C9` | n/a | Illustration |
| 300 | `#FEB0A5` | n/a | Illustration |
| 400 | `#FE8978` | 2.3:1 | Enquiry button hover |
| **500** | **`#FD614B`** | **2.96:1** | **Enquiry button fill (Deep Sea label), the logo's flight path and plane, unread counts. Not text on white** |
| 600 | `#E0523D` | 3.8:1 | Large text only |
| 700 | `#C34230` | 5.0:1 ✅ AA | The hero accent word; coral text where it is truly needed |
| 800 | `#A53322` | 6.7:1 ✅ AA | Text on coral-50 |
| 900 | `#882315` | 9.0:1 ✅ AAA | Rare |

### Neutral ("ink", cool-tinted so greys don't look muddy next to Sky Blue)
| Step | HEX | Contrast on white | Typical use |
|---|---|---|---|
| 0   | `#FEFDFE` | n/a | = Snowy White |
| 50  | `#F7FAFC` | n/a | Opaque glass fallback (reduced transparency) |
| 100 | `#EFF5F8` | n/a | Sunken surfaces, skeletons, neutral status cells |
| 200 | `#E3EAEF` | n/a | Card borders, dividers, chart grid |
| 300 | `#C9D4DC` | n/a | Strong borders, disabled fills |
| 400 | `#9AAAB6` | 2.4:1 | Input borders (not text) |
| 500 | `#5F717E` | 5.0:1 ✅ AA | Placeholders and the smallest permitted text |
| 600 | `#4E5F6C` | 6.5:1 ✅ AA | Muted text, lead paragraphs |
| 700 | `#36454F` | 9.8:1 ✅ AAA | Long-form prose |
| 800 | `#1F2E39` | 13.7:1 | Dark surfaces, dark glass fallback |
| 900 | `#0A1E2B` | 16.8:1 | = Deep Sea, primary text |

### Status colors
Functional only. Never use them for decoration.

| Role | Text / icon | Background |
|---|---|---|
| Success | `#1F7A4F` | `#E8F5EE` |
| Warning | `#9A5B00` | `#FFF4E0` |
| Error | `#B3261E` (hover `#9A1F18`) | `#FDECEA` |
| Info | `#07698E` (sky-700) | `#EEF7FB` (sky-50) |

> **Coral never means "error".** Error is its own red. Pair every status color with an icon and a text label so meaning never relies on color alone.

## Approved pairings

| Foreground | Background | Ratio | Allowed for |
|---|---|---|---|
| Deep Sea `#0A1E2B` | Snowy White | 16.8:1 | Everything |
| Snowy White | Deep Sea | 16.8:1 | Everything |
| Sky-700 `#07698E` | Snowy White | 6.1:1 | Body text, links, accent words |
| Snowy White | Sky-600 `#067EAA` | 4.6:1 | Buttons, body text |
| Snowy White | Sky-700 glass pill | 5.6:1 | Selected navigation and filter pills |
| Snowy White | **Sky Blue `#0593C6`** | 3.5:1 | **Large text only** (headlines 24px+ or 19px+ bold) |
| **Sky Blue** | Snowy White | 3.5:1 | **Large text, icons, UI shapes only** |
| Deep Sea | Sky Blue | 4.9:1 | Smaller text on sky-500 fills |
| Deep Sea | **Coral Red `#FD614B`** | 5.7:1 | Enquiry buttons |
| Coral-700 `#C34230` | Sky-50 ground | 4.9:1 | The hero accent word |
| Sky-300 `#82C9E3` | Deep Sea | 9.3:1 | Links on dark backgrounds |

### Avoid these pairings
- ❌ **White text on Coral Red `#FD614B`**: 3.0:1, fails AA. Enquiry buttons always use Deep Sea text.
- ❌ **Coral Red `#FD614B` text on Snowy White, at any size**: 2.96:1.
- ❌ **Coral on Sky Blue, or Sky Blue on Coral**: the two hues fight and the contrast is poor (about 1.2:1). The logo's Sky colourway swaps its coral for white for this reason.
- ❌ **Sky Blue body text on white**: 3.5:1 is too low for paragraphs. Use sky-700.
- ❌ **Pure black `#000`** anywhere in light mode. Use Deep Sea.
- ❌ **Gradients that run sky into coral.** Gradients stay within one family (sky-400 to sky-600) or run from sky to Deep Sea.

## Dark mode

The same system, inverted by tokens (`:root[data-theme="dark"]`). Light is the default; dark mode is only on when the visitor picks it.

| Role | Light | Dark |
|---|---|---|
| Page ground (sky-50) | `#EEF7FB` | `#0A1620` |
| Surfaces ("snow") | `#FEFDFE` | `#11232F` |
| Cards and controls (white) | `#FFFFFF` | `#142838` |
| Text ("deep") | `#0A1E2B` | `#E9F3F8` |
| Muted text (ink-600) | `#4E5F6C` | `#ABBDCA` |
| Links and accent words (sky-700) | `#07698E` | `#7FCAEA` |
| Primary button (sky-600) | `#067EAA` | `#56B7DF` |
| Selected pill | sky-700 glass, white label | light sky `#7FCAEA`, Deep Sea label (8:1) |
| Hero accent word | coral-700 `#C34230` | coral-500 `#FD614B` (keeps its saturation) |
| Shadows | Deep Sea tinted | black |

- **Kept light in both themes** (`.vz-tone-keep`): the Deep Sea footer, sky bands, coral enquiry buttons and text over photos. They already work on any page colour.
- Dark buttons turn light: the Deep Sea fill becomes the light text colour.
- The logo swaps to the reversed lockup; hero scrims turn Deep Sea.

## Dark sections inside a light page
Use Deep Sea `#0A1E2B` for the footer and overlays on photography (`.vz-inverse`):
- Text: Snowy White. Muted text: neutral-300. Accent words: Snowy White.
- Links: sky-300. Primary button: sky-400 fill with Deep Sea label.
- The coral enquiry button keeps its Deep Sea label.

## Photography and color
- Photos may introduce any natural color. Don't tint photos with brand colors.
- Light scrims over photography are Sky Tint; dark scrims are Deep Sea (40 to 60%). Never black.
- The hero photo (a traveller with a coral suitcase in an airport) is the Suitcase Rule in one picture: a cool, bright scene with one warm coral object. Campaign photos that can do the same fit the brand best.
