# Vizamore: Style Rules

## Brand personality
Vizamore is a **trusted travel consultant** in Dubai with a light, warm touch. It should feel like this:

| We are | We are not |
|---|---|
| Open, airy, sunlit | Cluttered, busy, discount-flyer |
| Warm and personal | Cold, corporate, bureaucratic |
| Expert and reassuring | Pushy or salesy |
| Big, easy to read, uncluttered | Dense, small, fiddly |

**The creative idea: "The Concourse Glass Wall."** Vizamore is an airport terminal seen through its curtain wall. The site sits on sky, photography is framed by a white rounded border like a window in that wall, and the things you act on are frosted glass panels and white cards floating in front. Coral is the colour of the suitcase. Data is set like a departures board, and a dotted flight path is the thread that runs through everything, including the logo.

The same world runs at two volumes: the public site is lit and persuasive; the staff portal is the operations desk behind the same wall, calmer, with glass only on its navigation.

---

## Layout and spacing
- **Container:** 1240px plus gutters (16px on phones, 24px from 768px, 40px from 1024px).
- **Spacing scale (4px base):** 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128. Don't use values outside the scale.
- **Section padding:** 64 to 96px on phones, 88 to 160px from 768px, scaled to the screen height.
- **The One Screen Rule:** size each home section to fit one screen (cap headings and leads with the viewport height). Photos keep their natural shapes (16:10, 16:11, 4:3), never squeezed. A section that cannot fit without squeezing becomes a deliberate two-screen section instead.
- **Nothing scrolls sideways.** Collections are grids you read by scrolling down (visas 4 across, places 4, holidays 3), never carousels or swipe strips.
- **Card details go below the photo, never on it.** The one exception is the dark glass caption plate on visa destination photos.
- **Alignment:** left-align text (start-align on Arabic pages, which mirror).
- **Rhythm:** sky ground with white cards and frames, tinted sky bands between, one Deep Sea footer. White and blue cover about the same area.

## Shape
Pills for everything you press or pick; a clear radius ladder for everything that holds content.

| Radius | Use |
|---|---|
| 999px (pill) | Buttons, chips, tabs, toggles, glass chips on photos |
| 4px | Tiny inline marks (flags use 2px) |
| 6px | Inputs, tags, status cells |
| 12px | Cards, images, enquiry cells |
| 20px | Feature panels, sheets, modals, the portal sidebar |
| 32px | Bands |
| 40px | The hero frame |

Circles mark icon chips. Don't mix sharp corners with rounded ones.

**The dotted flight path** is the one recurring line: a dotted great-circle arc that draws itself on scroll (through "How it works" and the account status timeline), with each step a stop on the route and pending legs drawn honestly as gaps. It is the same idea as the logo's flight path. Always sky, never coral; mirrored on Arabic pages.

## Elevation
Depth is frosted material plus soft shadows tinted with Deep Sea, never black.

| Name | Token | Use |
|---|---|---|
| Rest | `--vz-shadow-sm` | Cards and inputs at rest |
| Lift | `--vz-shadow-md` | Hovered cards, popovers |
| Float | `--vz-shadow-lg` | Sheets and floating panels |
| Frame | `--vz-shadow-xl` | The hero frame and modals |
| Brand glow | `--vz-shadow-brand` | Sky-filled feature elements |
| Enquiry glow | `--vz-shadow-enquiry` | The coral enquiry button. Nothing else gets a coloured shadow |
| Glass | `--vz-glass-shadow` | Every glass panel (inner highlight plus a long soft drop) |

Opaque cards add a 1px ink-200 border.

## Glass

**The Glass Is For Touching Rule.** Glass (blur 22px, saturate 170%, Snowy White at 68%, 84% when it must be stronger) is used only on navigation, controls, sheets, the enquiry bar and the dark visa caption plates. Content you only read sits on opaque surfaces.

- **Text on glass reaches 4.5:1.**
- **Liquid glass** on the floating header bar, the phone dock and every selected pill: a clear lens with a lit rim and a two-step shadow. In Chromium the rim also bends what passes under it; other browsers get the same lens without the bend. Selected pills are sky-700 glass with white labels (5.6:1); in dark mode they turn light sky with Deep Sea labels.
- **No fluted glass.** It was removed from the brand.
- **On phones and touch screens** the blur drops to 12px and the fill thickens to 78%.
- **The Honest Fallback Rule:** under reduced transparency every glass surface turns opaque (ink-50 light, Deep Sea dark). Ship that fallback with every glass surface.

## Signature components

**The hero frame.** A full-bleed photo with a 6px Snowy White border and 40px corners inset over it (24px from the sides, 104px from the bottom); the photo carries on outside the frame. The navigation sits inside the frame's top edge; the enquiry bar straddles its bottom edge. On phones the frame is 4px with 28px corners, around the photo alone.

**The Photo Stays Clear Rule.** Nothing sits on the traveller in the hero. The headline goes on the photo's bright side behind a Sky Tint scrim.

**The enquiry bar.** The one form that matters: Visas / Tours / Others tabs above a single glass row of cells (destination, purpose, phone), with the coral "Get info" pill at its end. On phones it becomes a glass sheet.

**Departures-board status cells.** 32px cells with 6px corners, Signika 600 uppercase at 0.06em with a small leading dot. Tones: neutral (ink-100 / ink-800), info (sky-100 / sky-800), in progress (sky-600 / white), success, attention (warning), muted. When a status changes, the label flips through glyphs like a split-flap board for about 0.9s; screen readers get the final text at once.

## Buttons
Round, heavy and calm: Nunito 700 on a full pill, pressing in to 98%. Heights 44 / 48 / 52px.

| Variant | Fill | Label | Use |
|---|---|---|---|
| **Enquiry (coral)** | Coral Red, warm glow | Deep Sea | **Enquiry actions only**: "Get info", "Get visa info", "Get flight info". One per screen |
| **Primary** | sky-600 | Snowy White | The default action everywhere coral is not |
| **Dark** | Deep Sea | Snowy White | "Talk to us", segmented selections |
| **Glass** | Glass pill | Deep Sea | Actions on photography |
| **Secondary** | Transparent, 2px sky-600 outline | sky-700 | Alternatives |
| **Ghost** | Label only | sky-700 | Quiet actions |
| **On dark** | Transparent, 2px Snowy White outline at 70% | Snowy White | On Deep Sea and sky bands |
| **Danger** | Error red | White | Destructive actions in the portal |

- **Enquiry buttons say "Get info"** (or "Get visa info" and the like). Sentence case.
- **No arrows on buttons.** An icon is fine only where it adds meaning (a phone glyph on "Call us").
- **Focus:** a two-ring halo (3px Snowy White gap, then 2px Brand Sky). Disabled drops to 50% opacity.

## Forms
- **Boxed fields:** 48px, 6px corners, 1px ink-400 border on white, 16px padding; hover ink-500; focus turns the border Brand Sky with a 2px ring; errors switch to the error red with an inline icon and message (never coral).
- **Cells** (inside the enquiry bar and sheets): 64px rows with a round sky-50 icon chip (sky-700 glyph), a 13px ink-600 label over a bold Deep Sea value.
- **Labels** are always visible. Never use the placeholder as the label.
- **Dropdowns are always the themed select:** a rounded pill trigger and a rounded Snowy White list with a check on the chosen row. No browser-default dropdowns.
- Phone numbers always carry a country code; every enquiry ends in a phone number.

## Navigation
- **Public site:** logo left, five Nunito links in the centre, round pills for the theme toggle and the language toggle ("ع" / "EN"), and a dark "Talk to us" pill at the right. Once you scroll, the bar detaches into a floating liquid-glass pill; the current page sits on a sliding blue glass pill. Phones add a floating glass dock at the bottom.
- **Staff portal:** a glass sidebar with 20px corners; the active item is a Deep Sea pill with white text.
- **Social links** are their brand logos in round buttons.

## Motion
- **Easing:** ease out `cubic-bezier(0.22, 1, 0.36, 1)` for arrivals, in-out `cubic-bezier(0.65, 0, 0.35, 1)` for loops.
- **The Spring Rule:** every toggle and selection gives slightly while pressed (scale 0.95 in 110ms) and springs back with one soft overshoot (`--vz-ease-spring`, about 0.5s). Sliding pills use a spring too.
- **Headings rise line by line** from a mask (about 1s, staggered); blocks rise 28px and fade.
- **The liquid ripple:** changing theme or language spreads the new page out from the toggle in a soft-edged circle (about 820ms) while the old page stays still underneath.
- **Not allowed:** bounces for their own sake, spins, flashing, autoplaying carousels.
- **Under reduced motion everything stops:** no splits, no smooth scrolling, no sprite loops, no flips. Changes are instant.

## Voice and tone (for copywriters)
- **Warm and personal:** "We'll handle the details," not "Our services include…"
- **Clear and confident:** short sentences, plain words, no jargon or travel clichés ("hidden gem", "wanderlust", "once in a lifetime").
- **Reassuring:** say what happens next. After any action the reader knows who will contact them and how to track it.
- **Honest:** no invented prices, ratings, testimonials, counts or guarantees. Placeholders are marked until the real thing exists.
- Use "you" and "we".
- **No em dashes** in UI copy. Use a comma, a colon or a full stop.
- Run new copy through a humanizer pass before it ships.
- Every visible string exists in English and Arabic.

## Accessibility (non-negotiable)
- All text meets WCAG 2.2 AA: 4.5:1 for body text, 3:1 for large text and UI. Text on glass too.
- Sky Blue `#0593C6` and Coral Red `#FD614B` are **not** body-text colors on white. See the approved pairings in 01-color.md.
- Visible focus ring on every interactive element.
- Never rely on color alone to convey meaning.
- Minimum body size is 16px on web; the accent word is never below 24px.
- Honour `prefers-reduced-motion` and `prefers-reduced-transparency` everywhere.

---

## Quick do / don't

| ✅ Do | ❌ Don't |
|---|---|
| Balance Snowy White and Sky Blue equally | Let either white or blue take over the page |
| Filled coral only on enquiry buttons, with Deep Sea text | Coral icons, coral chips, coral body text, white text on coral |
| "Get info" on enquiry buttons | Arrows on buttons, "Submit", "Click here" |
| One Momo Trust Display word per heading (24px+) | Accent words in body copy, buttons or small headings |
| Signika for data, prices, statuses and tags | Signika headlines or body copy |
| Let headings stand on their own | Small uppercase labels above headings |
| Glass on navigation, controls, sheets and the enquiry bar | Reading content on glass; fluted glass |
| Grids you read by scrolling down | Sideways-scrolling strips and carousels |
| Card details below the photo | Text on top of the traveller or the photo |
| Filled Phosphor icons in Sky | Outline icons mixed with filled ones; emoji as icons |
| Deep Sea `#0A1E2B` for text; Deep Sea-tinted shadows | Pure black text or shadows (light mode) |
| Sky-to-Deep-Sea gradients | Sky-to-coral gradients |
