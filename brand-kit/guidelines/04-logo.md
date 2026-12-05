# Vizamore: Logo

The files, their colourways and how to rebuild them are in [`../logo/README.md`](../logo/README.md). Open `../logo/kit-preview.html` to see every file at once. This page covers the thinking behind the mark and how to use it.

## The idea

The mark is a **location pin with a flight path around it**: where you are going, and the journey that gets you there.

| Part | What it is | What it says |
|---|---|---|
| **The pin** | A Sky Blue arc on top and a Deep Sea V below | The destination. The arc is the sky; the V is the first letter of the name and the visa at the heart of the business |
| **The flight path** | A coral swoosh that sweeps in from behind on the left, crosses in front of the pin and climbs to the right | The journey. It is coral because coral is the suitcase colour, the traveller's colour |
| **The plane** | A minimal airliner on the swoosh's heading; the swoosh stops just short of its tail with a round end | Departure: the trip is already under way |
| **The wordmark** | "Vizamore" in Momo Trust Display, capital V, converted to outlines | The same face as the accent word in every heading, so the logo and the headlines speak with one voice |

The flight path in the mark is the same idea as the dotted flight path that runs through the website (How it works, the account timeline). One brand line, at two scales.

### The geometry
The mark is built, not drawn by eye, and that precision is part of the message: a consultancy that gets the details right.
- The pin's ring and both arms share one stroke weight, and both arms are exact tangents to the ring, so the outline runs from ring into arm without a seam on either side.
- Where the flight path crosses in front of the pin, a gap of constant width cuts the pin around it, so both ends of the arc and both tops of the V are trimmed along the same curve.
- Every file is generated from one set of geometry (`logo/src/flight.js`), so the marks, lockups, app icons and favicons always match.

## Versions

| File | Use |
|---|---|
| **Horizontal lockup** (mark + wordmark) | The default: site header, documents, email signatures |
| **Stacked lockup** (mark above wordmark) | Square or tall spaces: social posts, signage, the cover of a proposal |
| **Mark only** | Small spaces, avatars, stamps, where the name is already present |
| **Wordmark only** | Where the mark would repeat something already on the page |
| **App icon** | Deep Sea rounded tile (also light and Sky): app stores, social avatars |
| **Favicon** | The reversed mark on a Deep Sea tile, cropped tighter than the app icon so it holds at 16px. The site, portal and webmail all use this one |

### Colourways

| Colourway | On | Arc | V | Flight path and plane | Wordmark |
|---|---|---|---|---|---|
| **Primary** | Snowy White, the sky-50 ground, light photos | Sky Blue | Deep Sea | Coral | Deep Sea |
| **Reversed** | Deep Sea | Sky Blue to sky-300 gradient | Snowy White | White path, coral plane | Snowy White |
| **Reversed sky** | Sky Blue | Snowy White | Deep Sea | Snowy White (no coral on sky) | Snowy White |
| **Mono Deep Sea** | One-colour print, stamps, embroidery | Deep Sea | Deep Sea | Deep Sea | Deep Sea |
| **Mono white** | Dark photos, single-colour reverse | White | White | White | White |
| **Mono sky** | One-colour brand blue on light grounds | Sky Blue | Sky Blue | Sky Blue | Sky Blue |

In dark mode the website swaps to the reversed lockup automatically.

## Size and space

- **Clear space:** at least the wordmark's x-height (the height of the "z") on all sides.
- **Minimum size:** 24px tall on screen, 10mm in print. Below that, use the mark only. The pin reads down to 16px, but the flight path and plane need 32px or more to show.
- **On the website:** the header lockup is 42px tall on desktop and 36px on phones, 46px in the footer. The horizontal lockup is 3.246 times as wide as it is tall.

## Don't
- Recolour it outside the palette, or put coral next to Sky Blue (use the Reversed sky version on blue).
- Stretch, skew or rotate it.
- Add effects: shadow, glow, outline, bevel.
- Place it on coral, or on a busy part of a photo without a Deep Sea overlay.
- Re-typeset the wordmark in a live font, or set it in anything but the supplied outlines.
- Rearrange or separate the arc, V, flight path and plane, or use the plane on its own as a logo.
