# Vizamore Brand Kit

Colour, type, logo, imagery and style rules for **Vizamore**, the Dubai travel consultancy. This kit is the brand's source of truth: the website's tokens (`packages/ui/src/styles/tokens.css`) are generated from `tokens/vizamore-tokens.css`, and `DESIGN.md` at the repo root describes how the website applies it.

**The idea: "The Concourse Glass Wall."** Vizamore is an airport terminal seen through its glass wall: a sky ground, white frames and cards floating in front, frosted glass on the things you touch, coral for the suitcase, data set like a departures board, and a flight path that runs from the logo through the whole site.

## At a glance

| | |
|---|---|
| **Primary** | Sky Blue `#0593C6` · Snowy White `#FEFDFE` |
| **Accent** | Coral Red `#FD614B`: enquiry buttons only, plus a few attention marks |
| **Ink** | Deep Sea `#0A1E2B` (replaces black) |
| **Proportion** | 45% Snowy White · 45% Sky Blue family · ≤10% Coral |
| **System font** | Nunito: everything, headings at 800 |
| **Accent font** | Momo Trust Display: one word per heading (24px+), and the logo wordmark. Replaces Charm |
| **Data font** | Signika: refs, dates, prices, counts, statuses, tags (tabular figures) |
| **Arabic** | Tajawal for text, Aref Ruqaa for the accent word |
| **Logo** | A location pin (Sky arc, Deep Sea V) with a coral flight path and plane; wordmark in Momo Trust Display |
| **Icons** | Phosphor, filled, in Sky |
| **Illustration** | 100 chibi travellers (3D and 2D sets) for marketing and print; not used on the website or portal |

## Folder contents

```
brand-kit/
├── README.md                          ← you are here
├── vizamore-brand-guidelines.html     ← visual guide (open through a local server, see below)
├── serve.js                           ← tiny read-only server for the guide (port 5180)
├── guidelines/
│   ├── 01-color.md                    ← palette, roles, the Suitcase Rule, contrast, dark mode
│   ├── 02-typography.md               ← Nunito, Momo Trust Display, Signika, Arabic, type roles
│   ├── 03-style-rules.md              ← layout, shape, glass, components, buttons, motion, voice
│   ├── 04-logo.md                     ← the idea behind the mark, versions, sizes, don'ts
│   └── 05-imagery-icons-illustration.md ← icons, photography, chibi travellers, graphic devices
├── tokens/
│   ├── vizamore-tokens.css            ← CSS custom properties incl. dark mode (source of truth)
│   ├── vizamore-base.css              ← headings, accent word, buttons, glass, cards, status cells
│   ├── vizamore-tokens.json           ← W3C design tokens (Figma Tokens Studio / Style Dictionary)
│   └── tailwind.preset.js             ← Tailwind v3 preset
├── fonts/                             ← the website's woff2 files + licences
├── swatches/
│   └── vizamore-palette.svg           ← palette sheet for decks and design tools
├── logo/                              ← marks, lockups, wordmarks, app icons, favicons, PNGs (see its README)
└── illustrations/
    ├── chibi-travelers-3d/            ← PNG stills, WebP sprites, isometric scene (marketing)
    └── chibi-travelers/               ← animated SVG set (print, presentations)
```

## Quick start (web)

```html
<link rel="stylesheet" href="brand-kit/tokens/vizamore-tokens.css">  <!-- declares the fonts from brand-kit/fonts -->
<link rel="stylesheet" href="brand-kit/tokens/vizamore-base.css">

<h1>Your next <span class="vz-accent">Adventure</span> starts here</h1>
<p class="vz-lead">We plan every detail so you can simply enjoy the journey.</p>
<a class="vz-btn vz-btn--enquiry" href="#">Get info</a>
```

Pages that use the fonts must be opened through a web server (browsers block fonts loaded from `file://`). From the repo root, run `node brand-kit/serve.js` (or the `brand-kit` launch config) and open http://localhost:5180.

## The seven rules to remember
1. **Sky and white in equal measure.** The website sits on a sky ground with white cards and frames.
2. **The Suitcase Rule.** Filled coral is for enquiry buttons only ("Get info"), always with Deep Sea text. Icons, chips, dots and accent words are Sky.
3. **Sky Blue `#0593C6` isn't a body-text colour.** Use sky-700 `#07698E` for links and accent words.
4. **Nunito does the work.** One Momo Trust Display word per heading of 24px+. Signika only for data. No eyebrow labels above headings.
5. **Glass is for touching.** Navigation, controls, sheets and the enquiry bar; reading content stays opaque. Text on glass reaches 4.5:1.
6. **Nothing scrolls sideways, and nothing sits on the photo.** Collections are grids; card details go below photos.
7. **Rounded, calm and honest.** Pills and a 6 / 12 / 20 / 32 / 40 radius ladder, Deep Sea-tinted shadows, springy controls that stop under reduced motion, no invented facts, no em dashes in copy.
