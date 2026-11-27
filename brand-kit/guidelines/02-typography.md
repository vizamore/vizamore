# Vizamore: Typography

Vizamore uses three typefaces, each with its own job and a clear limit.

| Tier | Typeface | Role | Share of text on a page |
|---|---|---|---|
| 1 | **Nunito** | System font: headings, body, UI, buttons, navigation, forms | ~90%+ |
| 2 | **Charm** | Accent script: short emotional flourishes | 1–3 words per view |
| 3 | **Signika** | Tertiary, used cautiously: labels, data, figures, tags | ≤ 10% |

All three are free on Google Fonts (SIL Open Font License).

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Charm:wght@400;700&family=Nunito:ital,wght@0,400;0,600;0,700;0,800;1,400&family=Signika:wght@400;600&display=swap" rel="stylesheet">
```

For print or desktop design work, download and install them from fonts.google.com: Nunito, Charm, Signika.

---

## 1. Nunito: the system font

Nunito's rounded terminals feel friendly and approachable, which suits a consultancy that holds the traveller's hand. It does almost all of the work.

**Weights in use:** 400 Regular, 600 SemiBold, 700 Bold, 800 ExtraBold (+ 400 Italic).
Don't use 200/300 (too weak on Snowy White) or 900 (too heavy next to Charm).

| Style | Size / line-height | Weight | Tracking | Notes |
|---|---|---|---|---|
| Display | 60–72 / 1.05 | 800 | -0.015em | Hero only, one per page |
| H1 | 48 / 1.15 | 800 | -0.015em | One per page |
| H2 | 36 / 1.15 | 800 | -0.015em | Section titles |
| H3 | 30 / 1.3 | 700 | -0.015em | |
| H4 | 24 / 1.3 | 700 | 0 | |
| H5 / H6 | 20 / 18 | 700 | 0 | |
| Lead | 20 / 1.75 | 400 | 0 | Intro paragraph, neutral-600 |
| Body L | 18 / 1.6 | 400 | 0 | Long-form articles, guides |
| Body | 16 / 1.6 | 400 | 0 | Default. **Never smaller than 16px on web** |
| Small | 14 / 1.5 | 400–600 | 0 | Captions, helper text |
| Button | 16 / 1 | 700 | 0 | Sentence case |

**Mobile:** reduce Display to 40–44, H1 to 36, H2 to 28, H3 to 24. Body stays at 16.

**Rules**
- Use sentence case for headings and buttons. Don't set Nunito headings in all caps.
- Keep body text to a maximum line length of about 68 characters.
- Text color is Deep Sea `#0A1E2B`. Brand-colored headings use sky-700.
- Use bold for emphasis. Italic is for titles of publications and foreign phrases only.

---

## 2. Charm: the accent script

Charm adds a handwritten, postcard-from-abroad warmth. It works because it's rare.

**Weights:** 400 and 700. Prefer **700** on screen, because it holds up better at small sizes.

**Use it for**
- One swapped word or short phrase inside a Nunito headline: *"Your next **adventure** starts here"*, with "adventure" in Charm.
- Taglines and sign-offs: *"Travel, beautifully planned."*, *"Bon voyage!"*
- Destination names on campaign artwork and social posts.
- Personal touches: a consultant's signature on letters or thank-you cards.

**Rules**
- **One Charm moment per view** (one screen, slide, page or post).
- **Maximum 6 words.** Never use it for sentences, paragraphs, lists, buttons, navigation, form labels, prices or legal text.
- **Minimum size: 24px on screen, 18pt in print.** Set it at about 110–120% of the Nunito text beside it so the x-heights look balanced.
- **Never in ALL CAPS** and never letter-spaced. Script letters are meant to join.
- Colors: Sky Blue, Deep Sea, or Snowy White on Sky/Deep Sea/photography. On light sky tints (sky-50/100), use sky-600 instead of Sky Blue, which drops below 3:1 there. For coral Charm, use **coral-600 `#E0523D` on light backgrounds**, because Coral Red `#FD614B` is only 2.96:1 on Snowy White. Use **Coral Red on Deep Sea** (5.7:1).
- Never put Charm and Signika in the same component (e.g. the same card or banner).
- Never use it as the logo or a replacement wordmark.

---

## 3. Signika: tertiary, used cautiously

Signika is a slightly condensed, very legible sans built for wayfinding. It's useful where Nunito's round shapes get too wide or too soft, but it shouldn't compete with Nunito.

**Weights:** 400 and 600 only.

**Use it for**
- **Data and details:** itinerary tables, flight times, dates, durations, reference numbers.
- **Figures:** prices, statistics, countdowns. Use `font-variant-numeric: tabular-nums`.
- **Tags and chips:** "Visa assistance", "Family friendly", "Limited seats".
- **Infographics and maps:** labels and legends.

**Rules**
- **No more than about 10% of the text on any page.** If you're reaching for it in a paragraph, use Nunito.
- **Never for headlines larger than H5**, and never for body paragraphs.
- **Never in buttons or navigation.** Those are Nunito.
- **Never next to Charm** in the same component.
- **No eyebrow labels.** Don't put a small uppercase label (like "CURATED JOURNEYS") above a heading. The heading carries itself; if the words matter, work them into the heading or the intro text.
- When in doubt, use Nunito.

---

## Pairing examples

```
┌──────────────────────────────────────────────────────────┐
│ Your next adventure starts here     ← Nunito 800, 48, Deep Sea
│                     ^^^^^^^^^        "adventure" in Charm 700, Sky Blue
│ We plan every detail so you can     ← Nunito 400, 20, neutral-600
│ simply enjoy the journey.
│ [ Book a consultation ]             ← Nunito 700, 16, coral button
└──────────────────────────────────────────────────────────┘
```

```
┌───────────── Itinerary card ─────────────┐
│ Kyoto & Osaka                 ← Nunito 700, 24
│ 7 NIGHTS · MAR 12–19          ← Signika 600, 12, UPPERCASE, neutral-600
│ Temples, tea houses and …     ← Nunito 400, 16
│ From  $2,450                  ← "From" Nunito 14 / price Signika 600 24
└──────────────────────────────────────────┘
```

## Fallback stacks
- Nunito → `"Segoe UI", system-ui, -apple-system, Roboto, sans-serif`
- Charm → `"Segoe Script", "Brush Script MT", cursive`. In emails, where web fonts often fail, **render Charm as an image** with alt text instead of relying on the fallback.
- Signika → `Nunito, "Segoe UI", system-ui, sans-serif`
