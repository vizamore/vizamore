# Vizamore Brand Kit

Color theme, typography and style rules for **Vizamore**, the travel consultancy.

## At a glance

| | |
|---|---|
| **Primary** | Sky Blue `#0593C6` · Snowy White `#FEFDFE` |
| **Accent** | Coral Red `#FD614B` |
| **Text / ink** | Deep Sea `#0A1E2B` (derived, replaces black) |
| **Proportion** | 45% Snowy White · 45% Sky Blue family · ≤10% Coral |
| **System font** | Nunito (headings, body, UI) |
| **Accent font** | Charm (1–6 word flourishes, ≥ 24px, one per view) |
| **Tertiary font** | Signika (labels, data, prices; ≤ 10% of text, used cautiously) |

## Folder contents

```
brand-kit/
├── README.md                        ← you are here
├── vizamore-brand-guidelines.html   ← visual guide: open in any browser
├── guidelines/
│   ├── 01-color.md                  ← palette, scales, contrast, approved pairings
│   ├── 02-typography.md             ← font roles, type scale, Charm & Signika limits
│   └── 03-style-rules.md            ← layout, shape, buttons, icons, imagery, voice, do/don't
├── tokens/
│   ├── vizamore-tokens.css          ← CSS custom properties (source of truth)
│   ├── vizamore-base.css            ← base typography, buttons, cards, tags
│   ├── vizamore-tokens.json         ← W3C design tokens (Figma Tokens Studio / Style Dictionary)
│   └── tailwind.preset.js           ← Tailwind preset
├── swatches/
│   └── vizamore-palette.svg         ← palette sheet for decks and design tools
└── logo/
    ├── README.md                    ← logo usage rules and file list
    ├── kit-preview.html             ← every logo file at a glance
    ├── vizamore-logo-*.svg / vizamore-mark*.svg / app icons / favicon
    └── png/                         ← PNG exports
```

## Quick start (web)

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Charm:wght@400;700&family=Nunito:ital,wght@0,400;0,600;0,700;0,800;1,400&family=Signika:wght@400;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="brand-kit/tokens/vizamore-tokens.css">
<link rel="stylesheet" href="brand-kit/tokens/vizamore-base.css">

<h1>Your next <span class="vz-accent vz-accent--sky">adventure</span> starts here</h1>
<p class="vz-lead">We plan every detail so you can simply enjoy the journey.</p>
<a class="vz-btn vz-btn--accent" href="#">Book a consultation</a>
```

## The five rules to remember
1. **Snowy White and Sky Blue in equal measure, Coral sparks.** Alternate white and blue sections. Keep coral to 10% or less, with one coral CTA per screen.
2. **Deep Sea text on coral buttons.** White on `#FD614B` fails contrast.
3. **Sky Blue `#0593C6` isn't a body-text color.** Use sky-700 `#07698E` for links and text.
4. **Nunito does the work.** Charm gets one short moment per view (24px and up, never in caps). Signika is only for labels and data.
5. **Rounded and airy.** Pill buttons, 12px cards, generous white space, soft Deep Sea-tinted shadows.
