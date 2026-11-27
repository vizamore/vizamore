# SGT Tourism — Image Manifest

Every image the site uses lives locally under `assets/img/`. Each path below
currently holds a **real, relevant placeholder photo** sourced from
Wikimedia Commons (freely licensed) — none are pulled from sgttravel.com.
These are working fallbacks, not final branding. **Drop your own photo in
with the same filename and dimensions and it goes live — no HTML/CSS
changes needed.**

Format: longest edge first (landscape = width×height, portrait = width×height).
JPG is fine for all of these; keep files under ~400KB where possible for
page speed (export at ~80% quality).

## assets/img/hero/
| File | Dimensions | Used on | Content |
|---|---|---|---|
| `hero-main.jpg` | 1800×1013 | Home hero, Blog CTA | Aerial turquoise-water beach shot |

## assets/img/intro/
| File | Dimensions | Used on | Content |
|---|---|---|---|
| `intro-passport.jpg` | 800×820 | Home "Our Story" | Passport pages & stamps close-up |
| `intro-planning.jpg` | 800×820 | Home "Our Story", Contact hero | Travel planning moment |

## assets/img/visa/ — country hero photos
Every visa country now has its own detail page at `visa/{slug}.html`, each
using two crops of the same source photo:

- `visa-{slug}.jpg` — 900×675 landscape (page hero, gallery cards, nav thumbnails)
- `visa-{slug}-tall.jpg` — 700×900 portrait (horizontal-scroll gallery cards)

| Slug | Country / hub | Landmark shown |
|---|---|---|
| `schengen` | Schengen (hub page) | Palais du Rhin, Strasbourg — ornate late-19th-century architecture |
| `france` | France | Eiffel Tower, Paris |
| `italy` | Italy | Grand Canal cityscape, Venice |
| `spain` | Spain | Sagrada Familia, Barcelona |
| `germany` | Germany | Brandenburg Gate, Berlin |
| `netherlands` | Netherlands | Canal houses, Amsterdam |
| `switzerland` | Switzerland | Matterhorn, Zermatt |
| `greece` | Greece | Acropolis, Athens |
| `austria` | Austria | Vienna State Opera |
| `portugal` | Portugal | Belém Tower, Lisbon |
| `sweden` | Sweden | Gamla Stan, Stockholm |
| `norway` | Norway | Geirangerfjord |
| `finland` | Finland | Helsinki Cathedral |
| `denmark` | Denmark | Nyhavn, Copenhagen |
| `czechrepublic` | Czech Republic | Prague Castle & Charles Bridge |
| `iceland` | Iceland | Hallgrímskirkja, Reykjavik |
| `belgium` | Belgium | Grand Place, Brussels |
| `usa` | USA | New York skyline & Statue of Liberty |
| `uk` | UK | Westminster Bridge & Big Ben, London |
| `canada` | Canada | Toronto skyline |
| `australia` | Australia | Sydney Harbour Bridge |
| `newzealand` | New Zealand | Auckland skyline |
| `umrah` | Umrah | Masjid al-Haram, Makkah |
| `russia` | Russia | Saint Basil's Cathedral, Red Square, Moscow |

Also in this folder (page-level, not per-country):
| File | Dimensions | Used on | Content |
|---|---|---|---|
| `visa-collage.jpg` | 1600×900 | Home visa CTA band, Visa Services hero | Passport entry stamp close-up |
| `visa-boarding.jpg` | 1600×900 | About, Visa Services, all country pages (highlights) | Traveller waiting at departure gate |

## assets/img/packages/ — holiday package photos
Every package now has its own detail page at `packages/{slug}.html`, each
using two crops of the same source photo, same naming pattern as visa/:

- `package-{slug}.jpg` — 900×675 landscape (hero, cards)
- `package-{slug}-tall.jpg` — 700×900 portrait (horizontal-scroll gallery cards)

| Slug | Package | Content |
|---|---|---|
| `europe` | Europe Holiday Packages | Lake Como, Italy |
| `uk` | UK Tour Packages | Edinburgh Castle |
| `schengen` | Schengen Tours | Swiss Alps |
| `family` | Family Holiday Packages | Families silhouetted on a beach at sunset |
| `honeymoon` | Honeymoon Packages | Maldives overwater villas *(original photo retained — re-sourcing found no suitable freely-licensed replacement)* |
| `group` | Group Tours | Tourist group, city walking tour |
| `corporate` | Corporate Holiday Package | Conference room, round-table setup |
| `thailand` | Thailand Holiday Package | Phi Phi Islands |
| `russia` | Russia Holiday Package | Winter Palace (Hermitage), Saint Petersburg |

## assets/img/destinations/
| File | Dimensions | Used on | Content |
|---|---|---|---|
| `destination-europe.jpg` | 1000×1000 | Home "Top Routes" spotlight | European old-town skyline at sunset |
| `destination-asia.jpg` | 700×900 | Home "Top Routes" spotlight | Thai temple architecture, Bangkok |
| `destination-banner.jpg` | 2000×760 | *(unused — spare wide banner slot)* | Wide panoramic |
| `destination-maldives.jpg` | 900×675 | Holiday Packages spotlight | Maldives overwater villas |
| `destination-bangkok.jpg` | 900×675 | *(spare — Bangkok reuses `blog-bangkok.jpg` instead)* | Bangkok |

The former `gallery-01.jpg`–`gallery-06.jpg` placeholders have been retired —
the homepage's horizontal gallery now pulls directly from `visa/*-tall.jpg`
and `packages/*-tall.jpg` (23 + 15 items) instead of a fixed 6-image set.

## assets/img/team/
"Meet the Team" (`about.html` / `ar/about.html`, `#team` section) uses the
real team roster and photos from the client's own `team.sgttravel.com` page —
not placeholders. Replace any of these in place if a team member's photo or
title changes.

| File | Dimensions | Used on | Content |
|---|---|---|---|
| `office.jpg` | 900×720 | About page hero | Modern office interior |
| `team-sabah-hameed.jpg` | 600×750 | Meet the Team | Sabah Hameed — CEO & Founder |
| `team-nehar-shinz.jpg` | 600×750 | Meet the Team | Nehar Shinz — CTO |
| `team-patricia-linatoc.jpg` | 600×750 | Meet the Team | Patricia Linatoc — Head of Operations |
| `team-athul-saji.jpg` | 600×750 | Meet the Team | Athul Saji — Sr. Travel Consultant |
| `team-deepak-vk.jpg` | 600×750 | Meet the Team | Deepak VK — Travel Consultant |
| `team-habeeb.jpg` | 600×750 | Meet the Team | Habeeb — Holiday Consultant |
| `team-liezel-caponpon.jpg` | 600×750 | Meet the Team | Liezel Caponpon — HR Executive |
| `team-karishma-b.jpg` | 600×750 | Meet the Team | Karishma B — Travel Consultant |

Clicking any team card opens a detail modal (name, role, phone, email,
office address, Call/WhatsApp actions) mirroring the individual profile
pages on `team.sgttravel.com` — see `#teamModal` in `about.html`.

## assets/img/testimonials/
| File | Dimensions | Content |
|---|---|---|
| `testimonial-emma.jpg` | 200×200 | Brand-coloured avatar placeholder — same reasoning as `team-03.jpg`: no appropriate anonymous, non-identifying candidate photo was found |
| `testimonial-michael.jpg` | 200×200 | Headshot (retained from prior sourcing pass) |
| `testimonial-sophia.jpg` | 200×200 | Headshot (retained from prior sourcing pass) |

## assets/img/blog/
| File | Dimensions | Used on | Content |
|---|---|---|---|
| `blog-thailand.jpg` | 800×600 | "Best Thailand Honeymoon Destinations" post + `blog/thailand-honeymoon.html` | Nai Yang Beach, Phuket |
| `blog-bali.jpg` | 800×600 | "Best Time to Visit Bali" post + `blog/bali-best-time.html` | Tegalalang rice terrace, Ubud |
| `blog-bangkok.jpg` | 800×600 | "Top Things to Do in Bangkok" post + `blog/bangkok-things-to-do.html`, Blog page hero | Wat Arun, Bangkok |

## assets/img/cta/
| File | Dimensions | Used on | Content |
|---|---|---|---|
| `cta-help.jpg` | 1600×900 | "Need Help Planning" band — Home, About, Visa Services, Holiday Packages, all 23 country pages, all 8 package pages | International arrivals hall, airport |

## assets/img/contact/
| File | Dimensions | Content |
|---|---|---|
| `map.jpg` | 900×520 | Al Bustan Center, Dubai — a real map screenshot works well here |

## Logo (already your real assets, not placeholders)
| File | Notes |
|---|---|
| `assets/img/sgt-logo.svg` | Header logo |
| `assets/img/sgt-logo-white.svg` | Footer logo (white version) |

---

## Page structure

Six hub pages at the repo root (`index.html`, `about.html`,
`visa-services.html`, `holiday-packages.html`, `contact.html`, `blog.html`),
plus three new subdirectories of standalone detail pages, each a full static
page with its own copy of the header/nav/footer (same no-template
architecture as the rest of the site):

- `visa/` — 23 pages (`schengen.html` hub + 22 individual countries)
- `packages/` — 8 pages, one per holiday package
- `blog/` — 3 pages, one per blog post

All nav menus, mobile menu, "Browse by country" grids, and package/blog
cards across all nine root-level pages link to these local pages instead of
sgttravel.com. Only the Privacy Policy/Terms links still point out to the
live site, since those pages weren't rebuilt locally.

### Arabic (RTL) pages

Every one of the 40 English pages above now has a full Arabic translation
under `ar/`, mirroring the same structure (`ar/index.html` … `ar/blog.html`,
`ar/visa/*.html`, `ar/packages/*.html`, `ar/blog/*.html`) — 80 pages total.
Arabic pages set `dir="rtl"` and use the Cairo Google Font; the site's
existing CSS mirrors automatically for grid/flex layouts, with a `[dir="rtl"]`
override block in `styles.css` handling arrow icons, dividers, and the few
hardcoded `text-align:left` rules. The horizontal-scroll galleries render as
a plain swipeable row on Arabic pages (`.gallery-h--static`) rather than the
GSAP pin-and-translate effect, since that scroll-jacking math was authored
assuming LTR and wasn't worth the risk of re-verifying under RTL. Every
English page's "العربية" toggle links to its matching `ar/` page, and every
Arabic page's "English" toggle links back — reuses the same images, no
separate Arabic image set needed.

**Total: ~120 photo slots** across hero/intro/visa/packages/destinations/
team/testimonials/blog/cta/contact, plus 2 logo SVGs. Replace any file in
place — same filename, same folder — and refresh the page.
