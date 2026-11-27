# Vizamore: Style Rules

## Brand personality
Vizamore is a **trusted travel consultant** with a light, warm touch. It should feel like this:

| We are | We are not |
|---|---|
| Open, airy, sunlit | Cluttered, busy, discount-flyer |
| Warm and personal | Cold, corporate, bureaucratic |
| Expert and reassuring | Pushy or salesy |
| Joyful, with restraint | Loud or gimmicky |

The visual system follows from that: lots of **Snowy White**, confident **Sky Blue**, a single spark of **Coral**, rounded **Nunito**, and one handwritten **Charm** touch.

---

## Layout and spacing
- **Grid:** 12 columns, max container width 1200px, 24px gutters (16px on mobile).
- **Spacing scale (4px base):** 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128. Don't use values outside the scale.
- **Section padding:** 96px vertical on desktop, 64px on mobile.
- **White space is a brand asset.** When unsure, add space before adding decoration.
- **Alignment:** left-align text. Center only short hero headlines and single-line CTAs.
- **Rhythm:** alternate Snowy White sections with Sky sections (sky-500 to sky-700 bands, or sky-50/100 tints) so white and blue cover about the same area. Use a Deep Sea band at most once per page, usually the footer.

## Shape
- **Rounded, friendly corners** to match Nunito:
  - Inputs and tags: 6px · Cards and images: 12px · Panels and modals: 20px · Hero media: 32px
  - Buttons and chips: fully rounded pill (999px)
- Don't mix sharp (0px) corners with rounded ones in the same layout.
- Signature motif: a gentle **arc or horizon curve** (like a flight path or the edge of the sky) to divide sections or frame images. Use one per page at most.

## Elevation
- Shadows are soft and tinted Deep Sea, never black. Use `--vz-shadow-sm/md/lg`.
- Cards rest at `sm` and lift to `md` on hover. Modals use `lg`.
- `--vz-shadow-brand` (a sky glow) is reserved for the hero CTA or a featured card, once per page.

## Buttons
| Variant | Fill | Label | Use |
|---|---|---|---|
| **Accent (Coral)** | Coral Red `#FD614B` | Deep Sea, Nunito 700 | **The** conversion action: "Book a consultation", "Plan my trip". **One per screen.** |
| **Primary (Sky)** | sky-600 `#067EAA` | Snowy White | Standard actions: "View itinerary", "Continue" |
| **Secondary** | Transparent, sky-600 2px border | sky-700 | Alternatives: "Learn more" |
| **Text link** | n/a | sky-700, underlined | Inline actions |

- Height 48px (min 44px touch target), horizontal padding 24px, pill shape.
- Sentence case and a verb first: "Plan my trip", not "SUBMIT" or "Click here".
- An icon is optional and goes on the right for forward motion (→) or on the left for meaning (📞).

## Forms
- Labels in Nunito 600, 14px, Deep Sea, always visible. Never use the placeholder as the label.
- Inputs: white fill, 1px neutral-400 border, 6px radius, 48px height. On focus, a sky-500 2px ring.
- Errors: error red `#B3261E` text plus an icon below the field, never coral.

## Iconography
- **Style:** rounded line icons, 1.5–2px stroke, rounded caps and joins (e.g. Phosphor "Regular", Lucide, Tabler).
- **Sizes:** 16 / 20 / 24 / 32px, aligned to the 4px grid.
- **Color:** Deep Sea or sky-700 by default. Sky Blue for decorative feature icons at 32px and up. Coral only for one highlighted icon.
- Don't mix filled and outlined icon sets, and don't use emoji as UI icons.

## Imagery
- **Mood:** bright, natural daylight, real moments, real people (diverse travellers, families, couples, solo travellers).
- **Composition:** plenty of open sky or negative space, so there's room for headlines.
- **Color:** true-to-life with gently lifted shadows. No heavy filters, HDR, or crushed blacks.
- **Avoid:** cheesy stock poses, overused landmark clichés shot head-on, people looking at the camera with thumbs up, AI-looking imagery with artifacts.
- **Treatment:** 12px or 32px radius (see Shape). Text on photos needs a Deep Sea overlay (see 01-color.md).

## Illustration and graphics
- Flat, simple shapes using the Sky scale plus a small coral detail, e.g. a coral sun, pin or plane.
- Line weights match the icons (2px). Rounded ends.
- Dotted flight-path lines (2px, sky-300, 6px dash) are a recurring brand device.

## Motion
- Calm and smooth, the way a plane glides. Use `--vz-ease-out`, 150–450ms.
- Allowed: fade and rise on scroll (8–16px), soft hover lifts, gentle parallax on hero imagery.
- Not allowed: bounces, spins, flashing, autoplaying carousels faster than 6s.
- Always respect `prefers-reduced-motion`.

## Voice and tone (for copywriters)
- **Warm and personal:** "We'll handle the details," not "Our services include…"
- **Clear and confident:** short sentences, plain words, no jargon or travel-agent clichés ("hidden gem", "wanderlust", "once in a lifetime").
- **Reassuring:** answer the worry before it's asked: costs, documents, timings.
- **Respectful of time:** lead with the benefit, then the detail.
- Use "you" and "we". Avoid exclamation marks in body copy; at most one per page, and Charm sign-offs are the place for it.

## Accessibility (non-negotiable)
- All text meets WCAG 2.2 AA: 4.5:1 for body text, 3:1 for large text and UI.
- Sky Blue `#0593C6` and Coral Red `#FD614B` are **not** body-text colors on white. See the approved pairings in 01-color.md.
- Visible focus ring on every interactive element.
- Never rely on color alone to convey meaning.
- Minimum body size is 16px on web, and Charm is never below 24px.

---

## Quick do / don't

| ✅ Do | ❌ Don't |
|---|---|
| Balance Snowy White and Sky Blue equally | Let either white or blue take over the page |
| One coral CTA per screen | Coral buttons, coral headings *and* coral icons together |
| Deep Sea text on coral buttons | White text on `#FD614B` |
| One Charm word in a Nunito headline | Charm paragraphs, Charm buttons, Charm in caps |
| Signika for data, prices and tags | Signika headlines or body copy |
| Let headings stand on their own | Small uppercase labels above headings |
| Rounded corners, pill buttons | Sharp corners mixed with rounded |
| Deep Sea `#0A1E2B` for text | Pure black `#000000` |
| Sky-to-Deep-Sea gradients | Sky-to-coral rainbow gradients |
