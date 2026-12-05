# Vizamore: Typography

Vizamore uses three Latin typefaces, each with its own job, plus two Arabic faces for /ar pages.

| Tier | Typeface | Role | Share of text |
|---|---|---|---|
| 1 | **Nunito** | Everything: headings at 800, body, UI, buttons, navigation, forms | ~90%+ |
| 2 | **Momo Trust Display** | The accent: one word per heading, and the logo's wordmark | 1 word per heading |
| 3 | **Signika** | Data only: refs, dates, prices, counts, statuses, tags | ≤ 10% |
| Arabic | **Tajawal** (text) and **Aref Ruqaa** (accent) | The same roles on Arabic pages | n/a |

> **Charm is retired.** It was the accent font until December 2026. Momo Trust Display replaced it on the website and in the logo. The CSS class on the site is still `.charm` and the token `--font-script`, for history.

## Font files

The kit ships the exact files the website loads, in `brand-kit/fonts/`:

| File | Family | Weights |
|---|---|---|
| `nunito-latin-wght-normal.woff2`, `nunito-latin-wght-italic.woff2` | Nunito | variable 200 to 1000 |
| `momo-trust-display-latin-400-normal.woff2` | Momo Trust Display | 400 (its only weight) |
| `signika-latin-wght-normal.woff2` | Signika | variable 300 to 700 |
| `tajawal-arabic-{400,500,700,800}-normal.woff2` | Tajawal | 400, 500, 700, 800 |
| `aref-ruqaa-arabic-700-normal.woff2` | Aref Ruqaa | 700 |

`tokens/vizamore-tokens.css` declares the `@font-face` rules for all of them. All five families are free under the SIL Open Font License 1.1 (the files come from Fontsource); you can use, embed and print them, but not sell the font files on their own. For design tools, install the desktop versions from Google Fonts or Fontsource.

---

## 1. Nunito: the system font

A round, friendly sans at heavy weight does all the talking.

**Weights in use:** 400 body, 600 small labels and form labels, 700 buttons, 800 every heading (+ 400 italic).

| Role | Size | Weight | Leading | Tracking | Notes |
|---|---|---|---|---|---|
| Display | clamp(2.6rem, 1.2rem + 5.2vw, 5.6rem) | 800 | 1.02 | -0.025em | Page heroes |
| Headline | clamp(2rem, 1.1rem + 2.8vw, 3.6rem) | 800 | 1.06 | -0.02em | Section headings |
| Title | clamp(1.4rem, 1.1rem + 0.9vw, 1.9rem) | 800 | 1.2 | -0.015em | Card and sub-section headings |
| Lead | clamp(1.0625rem, 0.95rem + 0.4vw, 1.3rem) | 400 | 1.65 | 0 | The one-paragraph promise under a heading; neutral-600, max 60ch |
| Body | 16px | 400 | 1.6 | 0 | **The UI minimum. Never smaller on web** |
| Prose | 17px | 400 | 1.75 | 0 | Articles and guides, 68ch measure, neutral-700 |
| Button | 15.6 to 16px | 700 | 1 | 0 | Sentence case, no arrows |

All h1 to h4 default to 800, -0.015em, 1.12 leading and balanced wrapping. A heading that holds an accent word gets 1.2 leading.

**Rules**
- Sentence case for headings and buttons. No all-caps Nunito.
- Text colour is Deep Sea `#0A1E2B`.
- Use bold for emphasis. Italic is for titles of publications and foreign phrases only.

---

## 2. Momo Trust Display: the accent

One Momo Trust Display word, a touch wider and taller than Nunito, gives each heading its accent. The logo's wordmark is set in the same face, so the logo and the headings share a voice.

**The Accent Word Rule**
- **One accent word per heading,** in headings of 24px or larger. A short accent phrase is allowed when it names one thing: "Boarding pass", "10 years in travel", "Travel insurance".
- **Set inside the Nunito heading at 1.04em,** weight 400 (its only weight) with `font-synthesis: none`, line-height 1. Momo's capitals stand 0.77em tall against Nunito's 0.72em, so at 1.04em they rise about a tenth above the words beside them. That lift is the accent.
- **First letter capitalised:** the word reads as a proper noun ("and More", "a Visa"). Single words get `text-transform: capitalize`; phrases are capitalised in the source.
- **Colour:** sky-700 on light grounds, Snowy White on dark. Only the home hero's word is coral: coral-700 in light mode, the full coral-500 in dark mode.
- **Load with `font-display: block`:** one short invisible moment instead of a jump from the fallback.
- **When headings animate in,** widen the line masks about 0.3em on each side so the taller word is never clipped while it rises.

**Never**
- In body copy, buttons, navigation, forms, prices or labels.
- In headings smaller than 24px.
- More than one per heading, or bolded (no synthetic bold).
- Letter-spaced.

---

## 3. Signika: the departures board

Data is set like a departures board. Signika is compact and tabular.

**The Departures Board Rule:** Signika is only for data: references, dates, prices, counts, statuses and tags, always with tabular figures (`font-variant-numeric: tabular-nums`). If it is not something you would read off a departures board, it is Nunito.

| Use | Style |
|---|---|
| **Label** (status cells, refs, fact labels, package meta) | 600, 13px, uppercase, 0.06em tracking, 1.2 leading |
| **Figures** (prices, counts, stats) | 600, tabular figures, sized with the content |
| **Meta lines** (flight times, dates, durations) | 400, 14px, neutral-600, tabular figures |
| **Status cells** | See 03-style-rules.md: 32px departures-board cells that flip through glyphs when a status changes |

**Rules**
- **No more than about 10% of the text on any page.**
- **Never for headlines or body paragraphs.**
- **Never in buttons or navigation.** Those are Nunito.
- **No eyebrow labels.** Don't put a small uppercase label (like "CURATED JOURNEYS") above a heading. Labels sit beside or inside data, never above a heading. The heading leads; context goes after it.
- When in doubt, use Nunito.

---

## 4. Arabic pages (/ar)

- **Tajawal** for text and headings: no letter-spacing (tracking breaks letter joins), 1.38 leading on headings, 1.75 on body.
- **Aref Ruqaa 700** for the accent word in place of Momo Trust Display, at 1.12em, line-height 1.25, no capitalisation.
- **Western digits** (0 to 9).
- Latin words inside Arabic text fall through to Nunito, Momo Trust Display and Signika.
- Layouts mirror; use logical properties (start/end), never left/right.

---

## Pairing examples

```
┌──────────────────────────────────────────────────────────┐
│ Your next Adventure starts here     ← Nunito 800, Headline, Deep Sea
│           ^^^^^^^^^                    "Adventure" in Momo Trust Display, 1.04em, sky-700
│ We plan every detail so you can     ← Nunito 400, Lead, neutral-600
│ simply enjoy the journey.
│ [ Get info ]                        ← Nunito 700, coral enquiry button, Deep Sea label
└──────────────────────────────────────────────────────────┘
```

```
┌───────────── Package card ───────────────┐
│ [photo]                                   ← details sit below the photo, never on it
│ Kyoto & Osaka                 ← Nunito 800, Title
│ 7 NIGHTS · MAR 12–19          ← Signika 600, 13, uppercase, 0.06em, neutral-600
│ Temples, tea houses and …     ← Nunito 400, 16
│ From  AED 0,000               ← "From" Nunito 14 / price Signika 600 tabular
└──────────────────────────────────────────┘
```

## Fallback stacks
- Nunito → `Tajawal, "Segoe UI", system-ui, -apple-system, Roboto, sans-serif`
- Momo Trust Display → `"Aref Ruqaa", "Arial Black", system-ui, sans-serif`. In emails, where web fonts often fail, render the accent word as an image with alt text, or let the whole heading fall back to Nunito 800.
- Signika → `Nunito, Tajawal, "Segoe UI", system-ui, sans-serif`
