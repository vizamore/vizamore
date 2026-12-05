# Vizamore: Icons, Imagery and Illustration

## Icons

**Phosphor, filled.** Pictorial icons (stamp, palm, plane, phone, pin, suitcase) use Phosphor's **fill** weight. Small glyphs that are only a stroke (arrows, carets, check, plus, minus, close) use **bold**, so they sit at the same visual weight as the filled shapes beside them.

- **Colour:** Sky. sky-700 for glyphs on light grounds, Snowy White on sky or Deep Sea fills. Icons are never coral.
- **Icon chips:** a round sky-50 chip with a sky-700 glyph (enquiry cells, feature lists).
- **Sizes:** 16 / 20 / 24 / 32px, on the 4px grid.
- **Social links:** the networks' own logos (Phosphor fill) in round buttons.
- **Flags:** country flags with 2px corners, beside the country name, never instead of it.
- Don't mix in outline icon sets, and don't use emoji as icons.
- On the website, import icons from `@vizamore/ui/icons` (the staff portal still uses Lucide line icons).

## Photography

- **Mood:** bright, natural daylight, real travellers in real places: solo travellers, couples, families, business trips.
- **Composition:** a bright, open side (sky, a pale wall, soft background) so a headline can sit there without covering anyone.
- **Colour:** true to life. No heavy filters, HDR, crushed blacks or brand-colour tints.
- **Shapes:** keep natural ratios (16:10, 16:11, 4:3). Never squeeze a photo to fit a box.
- **Treatment:** 12px corners on cards, the 40px white hero frame on the home page.
- **Text on photos:** only in the hero, on the bright side, behind a Sky Tint scrim (Deep Sea in dark mode). Card details go below the photo.
- **The hero:** a traveller with a coral suitcase in an airport. Nothing sits on the traveller. On Arabic pages the desktop photo is mirrored so the headline still sits on its bright side.
- **Sources and credits:** use only photos the business owns or has a licence for, and keep the credit with the file. Don't use AI-looking imagery, cheesy stock poses, or landmark clichés shot head-on.

## Illustration: the chibi travellers

Two sets of 100 friendly travellers in the Vizamore palette (Sky, Snowy White, a coral spark, Deep Sea), in `../illustrations/`.

**Not on the website or the staff portal.** The site and portal dropped them in December 2026: empty states, the 404 page and the enquiry receipt are text only, and the interface carries itself with type, icons and photography. The kit keeps the originals for marketing and offline use.

| Set | Folder | Format | Use |
|---|---|---|---|
| **3D** | `illustrations/chibi-travelers-3d/` | Lit 3D renders: still PNGs, 16-frame animated WebP sprites, plus one isometric scene | Social posts, short videos and stories, email (use a still PNG) |
| **2D** | `illustrations/chibi-travelers/` | Self-contained animated SVGs | Vector uses: print, presentations, signage, merchandise |

Groups (both sets): blonde traveller, hijabi traveller, Emirati traveller (kandoora, ghutra and agal), business traveller, families with kids, couples, world travellers. Each set's README lists every character and how to re-render.

**How to use them**
- **Marketing and offline only:** social posts, campaign graphics, printed material, presentations, merchandise. Never in the website or portal interface (empty states, error pages, confirmations, forms).
- **Supporting, not leading:** a character sits beside a message, never replaces the photo, the logo or the headline.
- **One per composition.** A crowd only in a deliberate scene (the isometric scene).
- **Decorative:** they never carry information on their own. On the web, give them `alt=""` and `aria-hidden="true"`.
- **Never on top of photography or text.**
- **Animation is gentle.** In web pages it stops under reduced motion; when several appear together, offset their `animation-delay` so they never move in sync.
- Match the set to the medium: don't mix 2D and 3D characters on the same page.

## Background light

The public site's sky ground carries slow, blurred, out-of-focus sky-family light (soft blobs drifting behind the content). In the staff portal it shows only around the navigation. Keep it faint enough that it never competes with content, never in coral, and still under reduced motion.

## Graphic devices

- **The dotted flight path:** a dotted great-circle arc in sky that draws itself on scroll, with each step a stop on the route. It echoes the flight path in the logo. See 03-style-rules.md.
- **The hero frame:** the white rounded border over full-bleed photography.
- **Departures-board cells** for statuses, flipping like a split-flap board when they change.
