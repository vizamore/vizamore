---
name: Vizamore
description: Visas, tours and travel help from Dubai, seen through the airport's glass wall.
colors:
  sky-brand: "#0593c6"
  sky-action: "#067eaa"
  sky-ink: "#07698e"
  sky-deep: "#085472"
  sky-haze: "#82c9e3"
  sky-mist: "#b4dfee"
  sky-wash: "#daeff6"
  sky-tint: "#eef7fb"
  coral: "#fd614b"
  coral-lit: "#fe8978"
  coral-soft: "#fff4f2"
  snow: "#fefdfe"
  deep-sea: "#0a1e2b"
  ink-800: "#1f2e39"
  ink-700: "#36454f"
  ink-600: "#4e5f6c"
  ink-500: "#5f717e"
  ink-400: "#9aaab6"
  ink-300: "#c9d4dc"
  ink-200: "#e3eaef"
  ink-100: "#eff5f8"
  ink-50: "#f7fafc"
  success: "#1f7a4f"
  success-bg: "#e8f5ee"
  warning: "#9a5b00"
  warning-bg: "#fff4e0"
  error: "#b3261e"
  error-bg: "#fdecea"
typography:
  display:
    fontFamily: "Nunito, Segoe UI, system-ui, -apple-system, Roboto, sans-serif"
    fontSize: "clamp(2.6rem, 1.2rem + 5.2vw, 5.6rem)"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Nunito, Segoe UI, system-ui, -apple-system, Roboto, sans-serif"
    fontSize: "clamp(2rem, 1.1rem + 2.8vw, 3.6rem)"
    fontWeight: 800
    lineHeight: 1.06
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Nunito, Segoe UI, system-ui, -apple-system, Roboto, sans-serif"
    fontSize: "clamp(1.4rem, 1.1rem + 0.9vw, 1.9rem)"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  lead:
    fontFamily: "Nunito, Segoe UI, system-ui, -apple-system, Roboto, sans-serif"
    fontSize: "clamp(1.0625rem, 0.95rem + 0.4vw, 1.3rem)"
    fontWeight: 400
    lineHeight: 1.65
  body:
    fontFamily: "Nunito, Segoe UI, system-ui, -apple-system, Roboto, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  script:
    fontFamily: "Momo Trust Display, Arial Black, system-ui, sans-serif"
    fontSize: "1.04em"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0"
  label:
    fontFamily: "Signika, Nunito, Segoe UI, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.06em"
    fontFeature: "tnum"
rounded:
  xs: "4px"
  sm: "6px"
  md: "12px"
  lg: "20px"
  xl: "32px"
  pill: "999px"
spacing:
  unit: "4px"
  gutter-mobile: "16px"
  gutter-desktop: "24px"
  section-mobile: "64px"
  section-desktop: "96px"
  container: "1240px"
  header: "76px"
components:
  button-accent:
    backgroundColor: "{colors.coral}"
    textColor: "{colors.deep-sea}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
    height: "48px"
  button-accent-hover:
    backgroundColor: "{colors.coral-lit}"
  button-primary:
    backgroundColor: "{colors.sky-action}"
    textColor: "{colors.snow}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.sky-ink}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.sky-ink}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
    height: "48px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.sky-ink}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
    height: "48px"
  button-dark:
    backgroundColor: "{colors.deep-sea}"
    textColor: "{colors.snow}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
    height: "48px"
  button-dark-hover:
    backgroundColor: "{colors.ink-800}"
  input:
    backgroundColor: "#ffffff"
    textColor: "{colors.deep-sea}"
    rounded: "{rounded.sm}"
    padding: "0 16px"
    height: "48px"
  board-status:
    backgroundColor: "{colors.ink-100}"
    textColor: "{colors.ink-800}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "0 10px"
    height: "32px"
  board-status-progress:
    backgroundColor: "{colors.sky-action}"
    textColor: "{colors.snow}"
  board-status-info:
    backgroundColor: "{colors.sky-wash}"
    textColor: "{colors.sky-deep}"
  card:
    backgroundColor: "#ffffff"
    textColor: "{colors.deep-sea}"
    rounded: "{rounded.md}"
---

# Design System: Vizamore

## Overview

**Creative North Star: "The Concourse Glass Wall"**

Vizamore is an airport terminal seen through its curtain wall. The public site sits on sky (a Sky Tint ground with slow sky-family light), the photography is framed by a white rounded border like a window in that wall, and the things you act on are frosted panels and white cards floating in front. Coral is the colour of the suitcase: the enquiry buttons and small accents (icon chips, dots, the accent word in a heading) carry it. Everything else is cool and legible.

The same world runs at two volumes. The public site (a Persuade surface) is lit and visa-first: the hero photo runs edge to edge under an inset white frame whose top edge holds the navigation, every collection is a grid you read by scrolling down (never sideways), a dotted flight path is the continuous thread, and headings rise line by line. The staff portal (an Operate surface) is the operations desk behind the same wall: glass only on the sidebar, top bar, sheets and dialogs, content on opaque white cards, and the faint blob field visible only around the navigation. The webmail skin carries the palette and Nunito into Roundcube and stops there.

Data is set like a departures board. References, dates, prices, counts and statuses are Signika with tabular figures; status chips are departures-board cells that flip through glyphs (split-flap) when a status changes. Customers and staff read the same status vocabulary.

**Key Characteristics:**
- Snowy White ground, Deep Sea text, sky-family light; Tailwind's default palette is cleared so only brand colours exist.
- Liquid glass on the navigation, controls, sheets and the enquiry bar, never on plain reading content.
- A white rounded frame over full-bleed photography in the hero. No fluted glass; the floating bars and selected pills are liquid glass that refracts what passes under its rim.
- Nunito everywhere at 800 for headings, one Momo Trust Display accent word per heading, Signika only for data. Filled icons (Phosphor fill; bold for small glyphs; planes from Material Symbols Rounded, filled, for a slimmer body).
- Pills for actions and chips; a 12 / 20 / 32 radius ladder for cards, sheets and frames.
- Shadows always tinted with Deep Sea, never black.

## Colors

A cool sky palette on near-white, one warm coral accent, and neutrals tinted toward sky so greys never turn muddy.

### Primary
- **Brand Sky** (sky-brand): the brand value itself. Large brand fills, the focus ring, list markers, icon tint. Not a text colour on white.
- **Action Sky** (sky-action): primary buttons with Snowy White labels (4.6:1), the accent word, chart series, the "in progress" status cell, and the first stop of the sky band gradient.
- **Ink Sky** (sky-ink): links, secondary and ghost button labels, the primary hover, icon chips in enquiry cells.
- **Deep Sky** (sky-deep): link hover, primary active, the dark end of the sky band and the final CTA.
- **Haze, Mist, Wash, Tint** (sky-haze, sky-mist, sky-wash, sky-tint): the public page ground (Tint), the tinted section band (Wash), panel gradients, selection and scrollbar, the info status cell.

### Secondary
- **Coral** (coral): enquiry actions ("Get info", "Get visa info" on each visa card, "Get flight info" and the like), always labelled in Deep Sea (5.7:1) with a soft coral glow shadow; plus the few things that must catch the eye: the hero's accent word (coral-700, 4.9:1), unread message counts and the saved heart. Icons, chips, dots, stops and edges are Sky.
- **Lit Coral** (coral-lit): the coral CTA's hover state.
- **Coral Soft** (coral-soft): faint warm wash; rare.

### Neutral
- **Snowy White** (snow): page ground, text on Deep Sea and on sky fills, the focus ring's inner gap.
- **Deep Sea** (deep-sea): all body text and headings (16.8:1 on snow), the dark button, the active sidebar item, the ref tag.
- **Ink 800 to 50** (ink-800 ... ink-50): a sky-tinted grey ramp. 600 is muted text (6.5:1) and lead paragraphs; 500 the smallest permitted text and placeholders (5.0:1); 400 input borders; 200 card borders and chart grid; 100 sunk surfaces, skeleton base and neutral status cells; 50 the opaque glass fallback. 800 is the dark glass fallback under reduced transparency.
- **Status** (success, warning, error and their -bg tints): functional only. Error is its own red; coral never means error.

### Named Rules
**The Suitcase Rule.** Coral marks the way to enquire: filled coral buttons are for enquiry actions only, always with Deep Sea text. Beyond that, coral is used sparingly, only where attention is the point (the hero word, unread counts, the saved heart). Icons, icon chips, dots, edges and accent words are Sky; coral text in body copy is never used.

**The Cleared Palette Rule.** Tailwind's default colours do not exist in this build (`--color-*: initial`). Every colour is a brand token generated from `brand-kit/tokens/vizamore-tokens.css`; a colour that is not in the frontmatter is not available.

**The Deep Sea Shadow Rule.** Shadows and dark scrims are tinted with Deep Sea (rgba(10, 30, 43, ...)), never pure black; light scrims over photography are Sky Tint.

## Typography

**Display Font:** Nunito (with Segoe UI, system-ui, Roboto)
**Body Font:** Nunito (same stack)
**Accent Font:** Momo Trust Display (with Arial Black, system-ui, sans-serif). The token is still called `--font-script` and the class `.charm`, from when the accent was the Charm script.
**Data Font:** Signika (with Nunito, Segoe UI), tabular figures

**Character:** a round, friendly sans at heavy weight does all the talking; one Momo Trust Display word, a touch wider and taller than Nunito, gives each heading its accent; Signika is the departures board, compact and tabular.

### Hierarchy
- **Display** (800, clamp 2.6rem to 5.6rem, 1.02, -0.025em): page heroes. The home hero uses `.hero-display`, which is also capped at 10.5svh so short windows keep the photo clear.
- **Headline** (800, clamp 2rem to 3.6rem, 1.06, -0.02em): section headings.
- **Title** (800, clamp 1.4rem to 1.9rem, 1.2): card and sub-section headings. All h1 to h4 default to 800, -0.015em, 1.12 and balanced wrapping.
- **Lead** (400, clamp 1.0625rem to 1.3rem, 1.65, ink-600, max 60ch): the one-paragraph promise under a heading.
- **Body** (400, 16px, 1.6): the UI minimum is 16px; long-form prose runs 17px at 1.75 with a 68ch measure.
- **Accent** (Momo Trust Display 400, its only weight, with `font-synthesis: none`; 1.04em of the Nunito beside it, line-height 1): one word, sky-action, inside a heading. Momo Trust Display capitals stand 0.77em tall against Nunito's 0.72em, so at 1.04em they rise about a tenth above the words beside them. A heading that holds an accent word gets 1.2 leading so the tall letters never touch the line above or below. Momo Trust Display loads with `font-display: block` (one short invisible moment instead of a jump from a fallback), and heading reveals widen their line masks (`.vz-line-mask`, clip extended about 0.3em on each side) so the word is never cut while it rises.
- **Arabic** (on /ar): Tajawal for text and headings (no tracking, 1.38 leading on headings, 1.75 body), Aref Ruqaa 700 for the accent word in place of Momo Trust Display, Western digits; Latin words fall through to Nunito, Momo Trust Display and Signika.
- **Label** (Signika 600, 13px, 0.06em, uppercase): status cells, refs, fact labels on visa pages, package meta. Labels sit beside or inside data, never above a heading.

### Named Rules
**The Accent Word Rule.** One Momo Trust Display word per heading, in headings of 24px or larger, set inside a Nunito heading at 1.04em, first letter capitalised (`.charm` applies `text-transform: capitalize`; a short accent phrase such as "Boarding pass", "10 years in travel" or "Travel insurance" adds `normal-case` and is capitalised in the source). Sky-700 on light grounds, snow on dark; only the hero's "More" is coral: coral-700 in light mode and the full brand coral-500 in dark mode, so it keeps its saturation. Never body copy.

**The Departures Board Rule.** Signika is only for data: references, dates, prices, counts, statuses and tags, always with tabular figures. If it is not something you would read off a departures board, it is Nunito.

**The No Eyebrow Rule.** Nothing sits above a heading as a small uppercase label. The heading leads; context goes after it.

## Layout

A centred container of 1240px plus gutters (16px mobile, 24px from 768px, 40px from 1024px) on a 4px spacing grid. Sections breathe at 64 to 96px vertical padding on phones and 88 to 160px from 768px, scaled to the screen height. Type and controls sit a notch below the brand maximums (h2 up to 3.2rem, hero up to 4.9rem, large buttons 52px) so the page feels roomy. The fixed header reserves 76px.

The public home page opens on a full-bleed photo with a white rounded frame (6px border, 40px radius) inset 24px from the sides and 104px from the bottom; the photo carries on outside it. The header sits inside the frame's top edge and, once you scroll, detaches into a floating white bar with a soft white ring. The enquiry bar straddles the frame's bottom edge, centred; the headline sits on the photo's bright left half behind a Sky Tint scrim, and the side chips only appear when the window is tall enough. Every collection is a grid (visas 4 across with an 'all destinations' cell, places 4 across, holidays 3) with details below the photo, never on it. On mobile the photo is framed on its own, the headline and the enquiry sheet follow below it, and the bottom tab bar and (once the hero is passed) the header are floating liquid-glass pills with nothing behind them (no fade or blur strip): content scrolls freely underneath and bends through their rims; the footer carries the bottom bar's reserved height as padding, so the page ends in Deep Sea behind the bar; reveals start only once an element clears the bar.

The portal is a fixed glass sidebar on the left (role-filtered sections, the signed-in person at the foot) with an opaque content column: a page header with one primary action at the right, then white cards in a two-thirds / one-third grid. Lists page on the server and keep their filters in the URL.

## Elevation & Depth

Depth is a hybrid of frosted material and soft Deep Sea-tinted shadows. Glass panels carry their own compound shadow (an inner top highlight, a faint inner bottom line and a long soft drop) plus a specular rim drawn as a 1px gradient border, bright at the top-left and fading round. Opaque cards use the small and medium shadows with a 1px ink-200 border. Large drops are reserved for the hero frame and modals. The coral CTA carries its own warm glow; nothing else is coloured.

**Logo and favicon.** The mark is the flight pin (Sky arc and Deep Sea V cut by a coral flight path that ends in a coral plane); the wordmark is "Vizamore" in Momo Trust Display with a capital V, the same face as the accent words, so the logo and the headings share a voice. The header lockup is 42px tall on desktop and 36px on phones (46px in the footer), so the wordmark reads clearly; its width is 3.246 times its height. The favicon is the reversed mark (white V) on a Deep Sea rounded tile, cropped tighter than the app icon so it holds at 16px. Every file comes from `brand-kit/logo` (light, Deep Sea, Sky and one-colour versions of the mark, horizontal and stacked lockups, wordmarks, app icons and favicons; see its README). The thinking behind the mark, its versions and its sizes are in `brand-kit/guidelines/04-logo.md`; icons, photography and the chibi travellers in `05-imagery-icons-illustration.md`. The chibi travellers stay in the brand kit only: the site and portal don't use them (empty states, the 404 and the enquiry receipt are text only).

**Liquid glass** (`packages/ui/src/glass/liquid-glass.tsx`, `.liquid-glass`). The floating header bar, the phone dock and every selected pill (nav, enquiry tabs, segmented controls, filters, the track switcher) are a clear lens: a light tint, a lit rim (inset highlights top-left, a soft shade bottom-right) and a two-step cast shadow. In Chromium they also refract: the rim is modelled as a convex squircle of glass (n = 1.5), Snell's law gives the bend at each depth, and the result is a displacement map run as an SVG `backdrop-filter`, after kube.io's liquid glass write-up. The flat middle stays sharp, so labels keep 4.5:1. Other browsers get the same lens without the bend; reduced transparency makes it opaque. Selected pills are blue glass (sky-700 at .96, a faint top sheen, a sky-tinted shadow), with white labels at 5.6:1 (5:1 under the sheen); reduced transparency makes them solid sky-700. Inside the fixed header and the phone dock the pills slide with `layoutScroll` on the fixed element, so Motion measures them in the viewport and page scroll never adds a vertical drop to the slide. Round 14 made the lens more present: a deeper bezel (up to 26px) and thicker glass (2.2x the bezel) for a stronger bend, a faint colour split at the rim (red, green and blue displaced by 1, 1.1 and 1.2 times the scale, then screened together), a mostly clear tint (bar .58, dock .56, pill .5), a bright top sheen, a crisp 1px rim and a deeper cast shadow. Tints and lighting are tokens (`--lg-tint-*`, `--lg-rim`, `--lg-spec`, `--lg-sheen`, `--lg-caustic`), so dark mode swaps them: in dark mode the bars are Deep Sea glass and the selected pill turns light sky (#7FCAEA) with Deep Sea labels (8:1).

### Shadow Vocabulary
- **Rest** (`0 1px 2px rgba(10,30,43,.06), 0 1px 3px rgba(10,30,43,.08)`): opaque cards and inputs at rest.
- **Lift** (`0 4px 12px rgba(10,30,43,.08), 0 2px 4px rgba(10,30,43,.05)`): hovered cards, popovers.
- **Float** (`0 16px 40px rgba(10,30,43,.12), 0 4px 10px rgba(10,30,43,.06)`): sheets and floating panels.
- **Frame** (`0 30px 80px rgba(10,30,43,.18), 0 8px 24px rgba(10,30,43,.08)`): the hero frame and modals.
- **Brand glow** (`0 10px 30px rgba(5,147,198,.25)`): sky-filled feature elements.
- **Glass** (inset highlight + `0 18px 44px -12px rgba(10,30,43,.22), 0 4px 12px rgba(10,30,43,.06)`): every glass panel.

### Named Rules
**The Glass Is For Touching Rule.** Glass (blur 22px, saturate 170%, snow at .68, .84 when strong) is used only on navigation, controls, sheets, the enquiry bar and the dark visa plates. Content you only read sits on opaque surfaces. Text on glass reaches 4.5:1. On mobile and coarse pointers the blur drops to 12px and the fill thickens to .78.

**The One Screen Rule.** Every home section is sized to the usable viewport (after browser chrome): section padding, `.h2` and `.lead` are capped with `svh`. Photos keep natural shapes (16:10, 16:11, 4:3), never squeezed to fit. A section whose content cannot fit one screen without squeezing is laid out as a deliberate two-screen section instead (the visas grid: larger cards three across, the all-destinations card spanning two columns with links to every other guide). Measured at 1536x774 and 1440x900: every section's content fits one screen, visas two. Sections are separated by generous breathing room (`.section` padding up to 8rem on desktop).

**The Photo Stays Clear Rule.** Nothing sits on the traveller in the hero. Text goes on the bright side behind a scrim, the only badge is the 10+ years stat (hidden on short windows), and card details go below photos rather than on them. On Arabic pages the desktop photo is mirrored so the headline still sits on its bright side; the phone photo is not, because no text covers it there.

**The Spring Rule.** Every toggle and selection answers like Apple's controls: it gives slightly while pressed (scale .95 in 110ms) and springs back with one soft overshoot (`--ease-spring`, a sampled under-damped spring, about 0.5s). Buttons do the same at .96. Sliding pills use a motion spring (`bounce .3`, 0.42s); ticks pop in, switch thumbs stretch while held. Cards lift 6px on hover with the same overshoot and dip when pressed (`.vz-lift`). `.vz-press` and `.vz-lift` sit outside Tailwind's layers so a `transition-colors` on the same element can't cancel the spring.

**The Honest Fallback Rule.** Under reduced transparency every glass surface turns opaque (ink-50 light, ink-800 or Deep Sea dark); under reduced motion nothing moves.

## Shapes

Pills for everything you press or pick: buttons, chips, the enquiry tabs, glass chips on photography. A clear radius ladder for everything that holds content: 6px for inputs, tags and status cells, 12px for cards, images and enquiry cells, 20px for feature panels, sheets and modals, 32px for bands and 40px for the hero frame. 4px is reserved for tiny inline marks; flags use 2px. Circles mark icon chips. The one recurring line is the dotted flight path: a dotted great-circle arc that draws on scroll through How it works (on desktop each step's dot is a stop at its own height and the line is drawn through the measured dots, then climbs away past the last one) and the account status timeline, with pending legs drawn honestly as gaps.

## Components

### Buttons
Round, heavy and calm: Nunito 700 on a full pill, pressing in to 98% scale.
- **Shape:** full pill (999px); heights 44 / 48 / 56px for sm / md / lg.
- **Accent:** coral with Deep Sea label and a warm glow; one per screen. Hover lightens to coral-lit.
- **Primary:** sky-action with Snowy White label; hover sky-ink. The default action everywhere coral is not.
- **Dark:** Deep Sea with Snowy White label; the nav's "Talk to us" and segmented selections.
- **Glass:** a glass pill with Deep Sea label, used on photography.
- **Secondary / Ghost / On-dark:** 2px sky-action outline with sky-ink label; label-only sky-ink with a sky-tint hover; 2px snow outline at 70% on dark bands.
- **Focus:** a two-ring halo (3px Snowy White gap, then 2px Brand Sky). Disabled drops to 50% opacity.

### Chips and Status Cells
- **Glass chips:** glass pills with Signika or Nunito labels floating on hero photography, tour tags and package meta.
- **Board status:** a 32px departures-board cell, 6px corners, Signika 600 uppercase at 0.06em with a small leading dot. Tones: neutral (ink-100 / ink-800), info (sky-wash / sky-deep), progress (sky-action / snow), success, attention (warning), muted. When a status changes the label flips through glyphs for 0.9s and settles; screen readers get the final text at once.

### Cards / Containers
- **Corner Style:** 12px for cards, 20px for panels and sheets.
- **Background:** opaque white on snow in the portal and for reading content; glass only where the card is a control.
- **Shadow Strategy:** Rest at idle, Lift on hover (see Elevation & Depth).
- **Border:** 1px ink-200.
- **Internal Padding:** 20 to 28px.
- **Dark visa plate:** a dark glass caption plate inset 10px into the bottom of a destination photo, snow text.

### Inputs / Fields
- **Boxed:** 48px, 6px corners, 1px ink-400 border on white, 16px padding; hover ink-500; focus turns the border Brand Sky with a 2px Brand Sky ring; errors switch to the error red with an inline icon message.
- **Cell:** inside the enquiry bar and sheets, a 64px list cell with a round sky-50 icon chip (sky-700 glyph), a 13px ink-600 label over a 28px value row (bold Deep Sea text, a dial-code button, a segmented control or a - n + stepper all fit that row), hovering to white at 55%. On phones the flight cell carries a small Return checkbox beside the dates.

### Dark mode
The same system, inverted by tokens (`:root[data-theme="dark"]` in `tokens.css`): grounds go Deep Sea (sky-50 #0A1620), cards and controls raise to #11232F and #142838, text goes to a soft white, sky accents brighten (sky-700 becomes #7FCAEA for links and accent words), status colours lighten, shadows turn black, and dark buttons turn light (Deep Sea fill becomes the light text colour). Coral enquiry buttons, the footer and sky bands keep their light-theme colours (`.tone-keep`). The logo swaps to the reversed lockup, and the hero scrims turn Deep Sea so the headline reads on the photo. Light is the default for everyone; dark mode is only on when the visitor picks it with the header toggle (remembered in that browser).

### Navigation
- **Public:** inside the top edge of the hero frame on the home page (no fill on desktop, glass on phones), then a floating liquid-glass bar once you scroll (hover only turns a link sky-700, with no background; the current page sits on a sliding blue glass pill with white text, which turns light sky with Deep Sea text in dark mode), and on other pages: logo left, five Nunito links centre, two separate round pills for the theme toggle (sun/moon, with a spring turn) and the language toggle ("ع" or "EN"), both changing the page with the liquid ripple (see Motion), "Track enquiry" (from 1280px) and a dark "Talk to us" pill right. On Arabic pages the whole bar mirrors. Phones add a floating glass bar at the bottom that appears after half a screen of scrolling.
- **Portal:** a glass sidebar with 20px corners, small Nunito 600 group names (Website, Company, Admin), items at 16px with line icons; the active item is a Deep Sea pill with snow text.

### Enquiry Bar (signature)
The one form that matters: Visas / Tours / Others tabs above a single glass row of cells (destination, purpose, phone), the coral "Get info" pill at its right end. On desktop it straddles the bottom edge of the hero frame at about 1100px wide; on mobile it becomes a glass sheet.

### Hero Frame (signature)
A 6px Snowy White border with 40px corners, inset over the full-bleed hero photo (24px from the sides, 104px from the bottom); the photo carries on outside it. The header lives in its top edge, the enquiry bar straddles its bottom edge. Phones get a 4px, 28px-radius version around the photo alone.

### Motion
Ease out `cubic-bezier(0.22, 1, 0.36, 1)` for arrivals, in-out `cubic-bezier(0.65, 0, 0.35, 1)` for loops. **Liquid ripple:** changing theme or language runs as a view transition (`src/lib/ripple.ts`, styles under `html[data-vt="ripple"]` in `globals.css`). The new page spreads out from the centre of the toggle in a circle with a soft, feathered edge (a radial mask on `::view-transition-new(root)`, grown through the registered `--vt-radius`, 820ms ease out) until it reaches the furthest corner; the old page stays still underneath. Without the View Transitions API, under reduced motion or on a hidden page, the change is instant. Headings rise line by line from a mask (1.05s, expo out, 0.09s stagger), split once after fonts load and then revert to the original markup. Blocks rise 28px and fade with a small overshoot (`back.out(1.3)`; scale-ins `back.out(1.6)`), or open with a rounded clip. Panels, lists and layout changes use one family of motion springs (`packages/ui/src/motion/springs.ts`: `springSoft` bounce .22 over 0.48s is the MotionConfig default, `springPop` bounce .36 for toasts, menu items and swapped fields, `springBounce` for pills); opacity never bounces, exits are quick and plain. Lenis smooth scrolling runs on fine pointers only, with lerp smoothing (0.09 a frame) so a flick glides out and the next wheel tick carries on from where the page is; anchor jumps take 1.2s ease-out-quint. Touch keeps the platform's own scrolling and bounce. Popovers spring in over 440ms, modals 580ms, both out in 120 to 160ms. Under reduced motion everything stops: no splits, no Lenis, no sprite loops, no flaps.

## Do's and Don'ts

### Do:
- **Do** pull every colour, radius, shadow and easing from `packages/ui/src/styles/tokens.css`, generated from the brand kit.
- **Do** keep filled coral for enquiry actions, with Deep Sea text on it (5.7:1).
- **Do** word enquiry buttons as "Get info" (or "Get visa info" and the like) and leave arrows off buttons.
- **Do** use the themed select (`NativeSelect` / `Select` in `@vizamore/ui`): a rounded pill trigger and a rounded snow list with a check on the chosen row. No browser-default dropdowns.
- **Do** show social links as their brand logos (Phosphor fill) in round buttons.
- **Do** set refs, dates, prices, counts and statuses in Signika with tabular figures, and statuses as board cells.
- **Do** put one Momo Trust Display accent word in each section heading of 24px or larger.
- **Do** keep glass to navigation, controls, sheets, the enquiry bar and the dark visa plates, with text at 4.5:1 or better.
- **Do** ship the opaque reduced-transparency fallback with every glass surface.
- **Do** honour `prefers-reduced-motion` and `prefers-reduced-transparency` everywhere.
- **Do** tint shadows with Deep Sea.

### Don't:
- **Don't** put a small uppercase label (eyebrow) above any heading.
- **Don't** use em dashes in UI copy.
- **Don't** use coral for errors, or put white text on coral.
- **Don't** scroll anything sideways; collections are grids you read by scrolling down.
- **Don't** put card details on top of a photo; they go below it.
- **Don't** use the accent font for more than a short phrase, or in headings below 24px.
- **Don't** use Tailwind default colours or off-token hex values.
- **Don't** lay plain reading content (articles, address blocks, long lists) on glass.
