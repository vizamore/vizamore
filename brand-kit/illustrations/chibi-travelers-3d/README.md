# Vizamore chibi travellers: 3D

100 travellers built as lit 3D models (Three.js) in a Pixar-style cartoon look and rendered at an isometric angle, plus one continuous isometric scene. They use the Vizamore palette: Sky, Snowy White, a Coral spark and Deep Sea.

The website and staff portal don't use them (since December 2026); they are kept for social posts, campaign graphics, email and print. See `../../guidelines/05-imagery-icons-illustration.md`.

Proportions are stylised but believable. Adults are about four heads tall, and children have bigger heads. The heads are sculpted with a nose, cheekbones, chin and eye sockets. Eyeballs sit in the sockets under moving lids, and hair is modelled as tapered clumps. Bodies, limbs, clothes and shoes are lofted from shaped cross-sections, and the hands have fingers and a thumb. The earlier round chibi rig is kept in `src/legacy/chibi3d-round.js`.

| Folder / file | What it is |
|---|---|
| `png/NNN.png` | Still render, transparent, 2x (about 610 px wide for one person, wider for groups) |
| `sprites/NNN.webp` | Animated loop: one strip of 16 frames, transparent, about 130 KB |
| `png/hero-scene.png`, `sprites/hero-scene.webp` | The continuous isometric diorama (made for a homepage hero; usable as a campaign banner) |
| `manifest.json` | Number, label, group, frame size and file size for every render |
| `contact-sheet.html` | All 100 animating on one page (open it through a local server) |
| `src/` | Model and render source, for re-rendering or adding poses |

| No. | Group |
|---|---|
| 001–014 | Blonde traveller |
| 015–028 | Hijabi traveller |
| 029–042 | Emirati traveller (kandoora, ghutra and agal) |
| 043–054 | Business traveller (suit) |
| 055–064 | Families with kids |
| 065–078 | Couples |
| 079–100 | World travellers |

## Animated sprites in a web page
Each sprite loops for 2 seconds: breathing, a blink, a gentle head sway, waving or lifted arms, and prop effects such as steam, confetti, a floating plane and twinkles. Offset `animation-delay` per instance so a crowd never moves in sync.

```html
<div class="vz-sprite" style="width:240px">
  <img src="/illustrations/sprites/031.webp" alt="" aria-hidden="true" style="animation-delay:-.7s">
</div>
```
```css
.vz-sprite { overflow: hidden; }
.vz-sprite img { display: block; width: 1600%; max-width: none; height: auto;
  animation: vz-play 2s steps(16) infinite; }
@keyframes vz-play { to { transform: translateX(-100%); } }
@media (prefers-reduced-motion: reduce) { .vz-sprite img { animation: none; } }
```

## Re-rendering
1. `node src/serve.js .` from this folder (serves on port 5179 and accepts the rendered files).
2. Open `http://localhost:5179/src/render.html` in Chrome or Edge.
3. In the console, run `renderOne(i)` for one character (0-based) or loop over `E` for all of them. Run `renderOne(0, {entry: HERO, name: 'hero-scene', ppu: 64})` for the hero scene.

Characters are defined at the bottom of `src/chibi3d.js` (outfit, hair, pose, props, effects). The character rig lives in `src/toon.js`: head sculpting, eyes and lids, hair clumps, body lofts, clothes, hands and shoes. Three.js loads from jsDelivr.

### Detail layer
- **Materials:** physically based, with procedural bump textures: woven cloth, denim twill, knit rib, hair strands and fine skin grain. Fabrics have sheen, and hard cases and shoes have a clear coat.
- **Faces:**
  - One sculpted head with a nose, brow ridge, cheeks, lips and chin
  - Glossy eyeballs with textured irises (blue for blonde characters, green for auburn, brown for the rest)
  - Upper and lower lids that blink and squint for each expression, with lashes on the women and girls
  - Shaped brows, a lip line or open smile with teeth, soft blush, ears, small earrings, and freckles on the blonde traveller
  - Beards and stubble that blend into the skin
- **Hair:** tapered clumps that follow the scalp, with partings and fringes. Long hair falls behind and in front of the shoulders, and there are bobs, buns, ponytails and pigtails. Curly hair is a rounded volume with a coiled texture.
- **Clothes:**
  - Collars, cuffs and hems, plus fabric folds on robes, skirts and the hijab
  - Lapels and pocket flaps, a pocket square, a sash bow and a Peter Pan collar
  - The kandoora collar band and tassel, and the abaya trim with gold buttons
  - The agal seated on the crown, with its tails
- **Shoes:** soles, toe caps, laces and a side stripe on trainers, glossy dress shoes, and sandals for the kandoora.
- **Props:**
  - Ribbed spinner suitcases with a luggage tag
  - Passport pages and emblem
  - Phone camera bump
  - Coffee lid and sleeve
  - Laptop keyboard
  - Camera lens rings
  - Boarding-pass barcode
  - Backpack zips and pockets
  - Crossbody bag flap
