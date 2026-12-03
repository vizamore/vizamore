# Website image brief

Every photograph vizamore.com uses, with where it is saved and a prompt to generate a replacement. The home hero (`apps/web/public/images/hero/airport-runner.jpg`) keeps its photo; section 4 has a prompt to clean it up and upscale it without changing the shot.

## Rules for every image

- High quality and cinematic, **with no people and no text** of any kind (no readable signs, captions, logos or watermarks). This is mandatory.
- Save as JPEG (quality 85) at the **file path** shown, keeping the exact file name so no code changes are needed. Generate at the listed generation size, then resize down to the final size.
- Colour: natural, cool-blue leaning, so photos sit well on the sky-blue site in both light and dark mode. No heavy filters.
- After replacing files, run `node scripts/gen-blur.mjs` to rebuild the blur placeholders and check the page on a phone and a desktop.
- Paths are relative to the repo root. Website paths start at `apps/web/public`, so `images/visas/visa-uk.jpg` is served at `/images/visas/visa-uk.jpg`.

### Style line (already included in every prompt below)

> High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### Negative prompt (use with every prompt if your tool supports one)

> people, person, crowd, tourist, hands, faces, silhouettes, text, letters, captions, signage, logos, watermark, border, frame, collage, split screen, oversaturated, HDR halos, fisheye, tilted horizon, cartoon, illustration, 3D render, plastic look, blurry, low resolution

### Formats

| Format | Final size | Ratio | Generate at | Composition |
|---|---|---|---|---|
| Destination hero | 2160 x 1440 | 3:2 | 3240 x 2160 (or the closest 3:2 your tool offers) | Wide establishing view. Keep the main subject slightly right of centre with open sky or water on the left third, because cards crop it to 4:3 and 16:10. |
| Destination gallery | 1536 x 960 | 16:10 | 2304 x 1440 | Medium-wide view with one clear subject in the middle third, so 4:3 and 16:11 crops still work. |
| Visa card | 900 x 675 | 4:3 | 1800 x 1350 | Landscape frame, landmark centred with breathing room on every side; the card crops it to 16:10. |
| Visa card, tall | 700 x 900 | 7:9 portrait | 1400 x 1800 | Portrait frame, landmark in the middle third, sky at the top; keep the bottom fifth calm because a label can sit under it. |
| Wide banner | 1600 x 900 | 16:9 | 3200 x 1800 | Wide frame, subject in the right half, quiet left half. |
| Square | 800 x 820 | about 1:1 | 1600 x 1640 | Near-square frame, subject centred, soft background. |

## 1. Destinations (tour packages, home destinations strip, Japan and South Korea visa pages)

Each destination has three photos: a wide hero and two gallery shots. They appear on tour package cards and pages, in the home page's places section, and on the Japan and South Korea visa cards and pages.

### Georgia

#### `apps/web/public/images/destinations/georgia-hero.jpg`

- Size: 2160 x 1440 (3:2), generate at 3240 x 2160 (or the closest 3:2 your tool offers)
- Prompt: Old Tbilisi: carved wooden balconies stacked on a hillside above the Mtkvari river, Narikala fortress walls on the ridge, warm late-afternoon light. Wide establishing view. Keep the main subject slightly right of centre with open sky or water on the left third, because cards crop it to 4:3 and 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/destinations/georgia-1.jpg`

- Size: 1536 x 960 (16:10), generate at 2304 x 1440
- Prompt: The Caucasus at Kazbegi: Gergeti Trinity Church alone on a green ridge with snow-capped Mount Kazbek behind, clear morning. Medium-wide view with one clear subject in the middle third, so 4:3 and 16:11 crops still work. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/destinations/georgia-2.jpg`

- Size: 1536 x 960 (16:10), generate at 2304 x 1440
- Prompt: Kakheti vineyard rows running towards the Caucasus foothills at golden hour, a stone wine cellar door in the foreground. Medium-wide view with one clear subject in the middle third, so 4:3 and 16:11 crops still work. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### Armenia

#### `apps/web/public/images/destinations/armenia-hero.jpg`

- Size: 2160 x 1440 (3:2), generate at 3240 x 2160 (or the closest 3:2 your tool offers)
- Prompt: Mount Ararat's snow cone rising above Khor Virap monastery and green plains at sunrise, thin mist in the valley. Wide establishing view. Keep the main subject slightly right of centre with open sky or water on the left third, because cards crop it to 4:3 and 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/destinations/armenia-1.jpg`

- Size: 1536 x 960 (16:10), generate at 2304 x 1440
- Prompt: Geghard monastery carved into a rocky gorge, sunlight on pink-grey stone, empty stone courtyard. Medium-wide view with one clear subject in the middle third, so 4:3 and 16:11 crops still work. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/destinations/armenia-2.jpg`

- Size: 1536 x 960 (16:10), generate at 2304 x 1440
- Prompt: Yerevan street of pink tuff-stone buildings with arched windows in soft evening light, empty pavement. Medium-wide view with one clear subject in the middle third, so 4:3 and 16:11 crops still work. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### Thailand

#### `apps/web/public/images/destinations/thailand-hero.jpg`

- Size: 2160 x 1440 (3:2), generate at 3240 x 2160 (or the closest 3:2 your tool offers)
- Prompt: Phang Nga Bay limestone karsts rising from emerald water, a single wooden longtail boat moored, early morning haze. Wide establishing view. Keep the main subject slightly right of centre with open sky or water on the left third, because cards crop it to 4:3 and 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/destinations/thailand-1.jpg`

- Size: 1536 x 960 (16:10), generate at 2304 x 1440
- Prompt: Wat Arun temple spire on the Chao Phraya river at blue hour, lights reflecting on still water. Medium-wide view with one clear subject in the middle third, so 4:3 and 16:11 crops still work. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/destinations/thailand-2.jpg`

- Size: 1536 x 960 (16:10), generate at 2304 x 1440
- Prompt: Turquoise lagoon of Koh Phi Phi framed by jungle cliffs, white sand, empty beach. Medium-wide view with one clear subject in the middle third, so 4:3 and 16:11 crops still work. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### Bali

#### `apps/web/public/images/destinations/bali-hero.jpg`

- Size: 2160 x 1440 (3:2), generate at 3240 x 2160 (or the closest 3:2 your tool offers)
- Prompt: Tegallalang rice terraces in layered green steps with tall coconut palms, soft morning light and mist. Wide establishing view. Keep the main subject slightly right of centre with open sky or water on the left third, because cards crop it to 4:3 and 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/destinations/bali-1.jpg`

- Size: 1536 x 960 (16:10), generate at 2304 x 1440
- Prompt: Pura Ulun Danu Bratan water temple on Lake Bratan, mountains behind, calm reflections. Medium-wide view with one clear subject in the middle third, so 4:3 and 16:11 crops still work. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/destinations/bali-2.jpg`

- Size: 1536 x 960 (16:10), generate at 2304 x 1440
- Prompt: Uluwatu cliffs over a turquoise reef break at sunset, frangipani branch in the foreground. Medium-wide view with one clear subject in the middle third, so 4:3 and 16:11 crops still work. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### Russia

#### `apps/web/public/images/destinations/russia-hero.jpg`

- Size: 2160 x 1440 (3:2), generate at 3240 x 2160 (or the closest 3:2 your tool offers)
- Prompt: Saint Basil's Cathedral and Red Square at blue hour, domes lit, wet cobblestones, empty square. Wide establishing view. Keep the main subject slightly right of centre with open sky or water on the left third, because cards crop it to 4:3 and 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/destinations/russia-1.jpg`

- Size: 1536 x 960 (16:10), generate at 2304 x 1440
- Prompt: Saint Petersburg: Church of the Savior on Spilled Blood across a canal at golden hour, still water. Medium-wide view with one clear subject in the middle third, so 4:3 and 16:11 crops still work. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/destinations/russia-2.jpg`

- Size: 1536 x 960 (16:10), generate at 2304 x 1440
- Prompt: Winter Palace and Palace Square under fresh snow at dawn, pale pink sky. Medium-wide view with one clear subject in the middle third, so 4:3 and 16:11 crops still work. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### Zanzibar

#### `apps/web/public/images/destinations/zanzibar-hero.jpg`

- Size: 2160 x 1440 (3:2), generate at 3240 x 2160 (or the closest 3:2 your tool offers)
- Prompt: Nungwi beach with white sand and turquoise shallows, a traditional dhow with a white sail offshore at sunset. Wide establishing view. Keep the main subject slightly right of centre with open sky or water on the left third, because cards crop it to 4:3 and 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/destinations/zanzibar-1.jpg`

- Size: 1536 x 960 (16:10), generate at 2304 x 1440
- Prompt: Stone Town rooftops and minarets at dusk, warm light on coral-stone walls, Indian Ocean beyond. Medium-wide view with one clear subject in the middle third, so 4:3 and 16:11 crops still work. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/destinations/zanzibar-2.jpg`

- Size: 1536 x 960 (16:10), generate at 2304 x 1440
- Prompt: A carved Zanzibari wooden door with brass studs in a quiet Stone Town alley, soft side light. Medium-wide view with one clear subject in the middle third, so 4:3 and 16:11 crops still work. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### Japan

#### `apps/web/public/images/destinations/japan-hero.jpg`

- Size: 2160 x 1440 (3:2), generate at 3240 x 2160 (or the closest 3:2 your tool offers)
- Prompt: Mount Fuji above Lake Kawaguchi with cherry blossom branches framing the view, clear spring morning. Wide establishing view. Keep the main subject slightly right of centre with open sky or water on the left third, because cards crop it to 4:3 and 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/destinations/japan-1.jpg`

- Size: 1536 x 960 (16:10), generate at 2304 x 1440
- Prompt: A quiet stone-paved Kyoto street in Higashiyama with wooden machiya houses and Yasaka pagoda at dawn, empty street. Medium-wide view with one clear subject in the middle third, so 4:3 and 16:11 crops still work. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/destinations/japan-2.jpg`

- Size: 1536 x 960 (16:10), generate at 2304 x 1440
- Prompt: Vermilion torii gates of Fushimi Inari receding up the hill, soft filtered light, empty path. Medium-wide view with one clear subject in the middle third, so 4:3 and 16:11 crops still work. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### South Korea

#### `apps/web/public/images/destinations/south-korea-hero.jpg`

- Size: 2160 x 1440 (3:2), generate at 3240 x 2160 (or the closest 3:2 your tool offers)
- Prompt: Gyeongbokgung Palace hall with painted eaves and Bukhansan mountains behind, autumn colours, clear sky. Wide establishing view. Keep the main subject slightly right of centre with open sky or water on the left third, because cards crop it to 4:3 and 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/destinations/south-korea-1.jpg`

- Size: 1536 x 960 (16:10), generate at 2304 x 1440
- Prompt: Gwanghwamun palace gate in Seoul at blue hour, lanterns lit, empty plaza. Medium-wide view with one clear subject in the middle third, so 4:3 and 16:11 crops still work. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/destinations/south-korea-2.jpg`

- Size: 1536 x 960 (16:10), generate at 2304 x 1440
- Prompt: Seoraksan National Park peaks with red and orange autumn maples and a stone bridge over a clear stream. Medium-wide view with one clear subject in the middle third, so 4:3 and 16:11 crops still work. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### Norway

#### `apps/web/public/images/destinations/norway-hero.jpg`

- Size: 2160 x 1440 (3:2), generate at 3240 x 2160 (or the closest 3:2 your tool offers)
- Prompt: Geirangerfjord between steep green cliffs with waterfalls, still water reflecting the mountains, summer morning. Wide establishing view. Keep the main subject slightly right of centre with open sky or water on the left third, because cards crop it to 4:3 and 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/destinations/norway-1.jpg`

- Size: 1536 x 960 (16:10), generate at 2304 x 1440
- Prompt: Northern lights over the Lofoten islands, red fishermen's cabins on stilts by a calm bay, snowy peaks. Medium-wide view with one clear subject in the middle third, so 4:3 and 16:11 crops still work. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/destinations/norway-2.jpg`

- Size: 1536 x 960 (16:10), generate at 2304 x 1440
- Prompt: Reine village in Lofoten under fresh snow at blue hour, jagged peaks behind. Medium-wide view with one clear subject in the middle third, so 4:3 and 16:11 crops still work. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### United States

#### `apps/web/public/images/destinations/usa-hero.jpg`

- Size: 2160 x 1440 (3:2), generate at 3240 x 2160 (or the closest 3:2 your tool offers)
- Prompt: Manhattan skyline from across the East River at blue hour, Brooklyn Bridge lit, calm water. Wide establishing view. Keep the main subject slightly right of centre with open sky or water on the left third, because cards crop it to 4:3 and 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/destinations/usa-1.jpg`

- Size: 1536 x 960 (16:10), generate at 2304 x 1440
- Prompt: Grand Canyon from Mather Point at sunrise, layered red rock and long shadows. Medium-wide view with one clear subject in the middle third, so 4:3 and 16:11 crops still work. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/destinations/usa-2.jpg`

- Size: 1536 x 960 (16:10), generate at 2304 x 1440
- Prompt: Golden Gate Bridge with fog rolling under the deck at golden hour, seen from the Marin headlands. Medium-wide view with one clear subject in the middle third, so 4:3 and 16:11 crops still work. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### Schengen Area (Europe)

#### `apps/web/public/images/destinations/schengen-hero.jpg`

- Size: 2160 x 1440 (3:2), generate at 3240 x 2160 (or the closest 3:2 your tool offers)
- Prompt: An Alpine lake town (Hallstatt style) with pastel houses and a church spire on the water's edge, mountains behind, still morning. Wide establishing view. Keep the main subject slightly right of centre with open sky or water on the left third, because cards crop it to 4:3 and 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/destinations/schengen-1.jpg`

- Size: 1536 x 960 (16:10), generate at 2304 x 1440
- Prompt: Lavender fields in Provence in long evening light, a stone farmhouse in the distance. Medium-wide view with one clear subject in the middle third, so 4:3 and 16:11 crops still work. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/destinations/schengen-2.jpg`

- Size: 1536 x 960 (16:10), generate at 2304 x 1440
- Prompt: Mediterranean coastal village of colourful houses stacked on cliffs above a turquoise cove (Amalfi coast style), early morning. Medium-wide view with one clear subject in the middle third, so 4:3 and 16:11 crops still work. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### Switzerland

#### `apps/web/public/images/destinations/switzerland-hero.jpg`

- Size: 2160 x 1440 (3:2), generate at 3240 x 2160 (or the closest 3:2 your tool offers)
- Prompt: The Matterhorn reflected in a still alpine lake at sunrise, wildflowers at the water's edge. Wide establishing view. Keep the main subject slightly right of centre with open sky or water on the left third, because cards crop it to 4:3 and 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/destinations/switzerland-1.jpg`

- Size: 1536 x 960 (16:10), generate at 2304 x 1440
- Prompt: Lake Lucerne with the old town's covered wooden bridge and mountains behind, calm water, clear morning. Medium-wide view with one clear subject in the middle third, so 4:3 and 16:11 crops still work. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/destinations/switzerland-2.jpg`

- Size: 1536 x 960 (16:10), generate at 2304 x 1440
- Prompt: A red mountain train crossing a curved stone viaduct (Landwasser style) through snowy pine forest. Medium-wide view with one clear subject in the middle third, so 4:3 and 16:11 crops still work. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### United Kingdom

#### `apps/web/public/images/destinations/uk-hero.jpg`

- Size: 2160 x 1440 (3:2), generate at 3240 x 2160 (or the closest 3:2 your tool offers)
- Prompt: Westminster and Big Ben across the Thames at blue hour, river lights and clear sky. Wide establishing view. Keep the main subject slightly right of centre with open sky or water on the left third, because cards crop it to 4:3 and 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/destinations/uk-1.jpg`

- Size: 1536 x 960 (16:10), generate at 2304 x 1440
- Prompt: Rolling Cotswolds countryside with honey-stone cottages and dry-stone walls, soft morning light. Medium-wide view with one clear subject in the middle third, so 4:3 and 16:11 crops still work. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/destinations/uk-2.jpg`

- Size: 1536 x 960 (16:10), generate at 2304 x 1440
- Prompt: Isle of Skye: the Old Man of Storr rock pinnacles above lochs at sunrise, dramatic clouds. Medium-wide view with one clear subject in the middle third, so 4:3 and 16:11 crops still work. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### New Zealand

#### `apps/web/public/images/destinations/new-zealand-hero.jpg`

- Size: 2160 x 1440 (3:2), generate at 3240 x 2160 (or the closest 3:2 your tool offers)
- Prompt: Milford Sound with Mitre Peak rising from dark still water, low clouds clearing, waterfalls on the cliffs. Wide establishing view. Keep the main subject slightly right of centre with open sky or water on the left third, because cards crop it to 4:3 and 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/destinations/new-zealand-1.jpg`

- Size: 1536 x 960 (16:10), generate at 2304 x 1440
- Prompt: Lake Tekapo with purple and pink lupins on the shore and the Southern Alps behind. Medium-wide view with one clear subject in the middle third, so 4:3 and 16:11 crops still work. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/destinations/new-zealand-2.jpg`

- Size: 1536 x 960 (16:10), generate at 2304 x 1440
- Prompt: Rolling green hills of the Waikato with a winding empty road at golden hour. Medium-wide view with one clear subject in the middle third, so 4:3 and 16:11 crops still work. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### Australia

#### `apps/web/public/images/destinations/australia-hero.jpg`

- Size: 2160 x 1440 (3:2), generate at 3240 x 2160 (or the closest 3:2 your tool offers)
- Prompt: Sydney Opera House and Harbour Bridge at blue hour from across the harbour, calm water reflections. Wide establishing view. Keep the main subject slightly right of centre with open sky or water on the left third, because cards crop it to 4:3 and 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/destinations/australia-1.jpg`

- Size: 1536 x 960 (16:10), generate at 2304 x 1440
- Prompt: The Twelve Apostles limestone stacks on the Great Ocean Road at sunset, golden cliffs. Medium-wide view with one clear subject in the middle third, so 4:3 and 16:11 crops still work. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/destinations/australia-2.jpg`

- Size: 1536 x 960 (16:10), generate at 2304 x 1440
- Prompt: Aerial view of Whitehaven Beach swirling white sand and turquoise water in the Whitsundays. Medium-wide view with one clear subject in the middle third, so 4:3 and 16:11 crops still work. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

## 2. Visa destinations (visa cards, visa pages, enquiry side panels)

Each visa has a landscape card photo and a tall card photo of the same landmark, composed separately (one is not a crop of the other). Japan and South Korea use the destination photos above.

### Schengen Area

#### `apps/web/public/images/visas/visa-schengen.jpg`

- Size: 900 x 675 (4:3), generate at 1800 x 1350
- Prompt: An Alpine lake town with pastel houses and a church spire on the water's edge, mountains behind, landscape composition. Landscape frame, landmark centred with breathing room on every side; the card crops it to 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/visas/visa-schengen-tall.jpg`

- Size: 700 x 900 (7:9 portrait), generate at 1400 x 1800
- Prompt: An Alpine lake town with pastel houses and a church spire on the water's edge, mountains behind, vertical composition. Portrait frame, landmark in the middle third, sky at the top; keep the bottom fifth calm because a label can sit under it. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### United States

#### `apps/web/public/images/visas/visa-usa.jpg`

- Size: 900 x 675 (4:3), generate at 1800 x 1350
- Prompt: New York skyline with the Empire State Building at blue hour, landscape composition. Landscape frame, landmark centred with breathing room on every side; the card crops it to 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/visas/visa-usa-tall.jpg`

- Size: 700 x 900 (7:9 portrait), generate at 1400 x 1800
- Prompt: New York skyline with the Empire State Building at blue hour, vertical composition. Portrait frame, landmark in the middle third, sky at the top; keep the bottom fifth calm because a label can sit under it. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### United Kingdom

#### `apps/web/public/images/visas/visa-uk.jpg`

- Size: 900 x 675 (4:3), generate at 1800 x 1350
- Prompt: Westminster and Big Ben across the Thames at golden hour, landscape composition. Landscape frame, landmark centred with breathing room on every side; the card crops it to 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/visas/visa-uk-tall.jpg`

- Size: 700 x 900 (7:9 portrait), generate at 1400 x 1800
- Prompt: Westminster and Big Ben across the Thames at golden hour, vertical composition. Portrait frame, landmark in the middle third, sky at the top; keep the bottom fifth calm because a label can sit under it. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### Canada

#### `apps/web/public/images/visas/visa-canada.jpg`

- Size: 900 x 675 (4:3), generate at 1800 x 1350
- Prompt: Moraine Lake in the Canadian Rockies, turquoise water below jagged peaks, early morning, landscape composition. Landscape frame, landmark centred with breathing room on every side; the card crops it to 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/visas/visa-canada-tall.jpg`

- Size: 700 x 900 (7:9 portrait), generate at 1400 x 1800
- Prompt: Moraine Lake in the Canadian Rockies, turquoise water below jagged peaks, early morning, vertical composition. Portrait frame, landmark in the middle third, sky at the top; keep the bottom fifth calm because a label can sit under it. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### Australia

#### `apps/web/public/images/visas/visa-australia.jpg`

- Size: 900 x 675 (4:3), generate at 1800 x 1350
- Prompt: Sydney Opera House sails at sunset with the harbour behind, landscape composition. Landscape frame, landmark centred with breathing room on every side; the card crops it to 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/visas/visa-australia-tall.jpg`

- Size: 700 x 900 (7:9 portrait), generate at 1400 x 1800
- Prompt: Sydney Opera House sails at sunset with the harbour behind, vertical composition. Portrait frame, landmark in the middle third, sky at the top; keep the bottom fifth calm because a label can sit under it. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### France

#### `apps/web/public/images/visas/visa-france.jpg`

- Size: 900 x 675 (4:3), generate at 1800 x 1350
- Prompt: The Eiffel Tower seen from Trocadéro gardens at sunrise, soft pink sky, landscape composition. Landscape frame, landmark centred with breathing room on every side; the card crops it to 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/visas/visa-france-tall.jpg`

- Size: 700 x 900 (7:9 portrait), generate at 1400 x 1800
- Prompt: The Eiffel Tower seen from Trocadéro gardens at sunrise, soft pink sky, vertical composition. Portrait frame, landmark in the middle third, sky at the top; keep the bottom fifth calm because a label can sit under it. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### Italy

#### `apps/web/public/images/visas/visa-italy.jpg`

- Size: 900 x 675 (4:3), generate at 1800 x 1350
- Prompt: A quiet Venice canal with moored gondolas and pastel palazzi at dawn, landscape composition. Landscape frame, landmark centred with breathing room on every side; the card crops it to 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/visas/visa-italy-tall.jpg`

- Size: 700 x 900 (7:9 portrait), generate at 1400 x 1800
- Prompt: A quiet Venice canal with moored gondolas and pastel palazzi at dawn, vertical composition. Portrait frame, landmark in the middle third, sky at the top; keep the bottom fifth calm because a label can sit under it. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### Spain

#### `apps/web/public/images/visas/visa-spain.jpg`

- Size: 900 x 675 (4:3), generate at 1800 x 1350
- Prompt: Sagrada Família towers in Barcelona against a clear blue sky, golden side light, landscape composition. Landscape frame, landmark centred with breathing room on every side; the card crops it to 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/visas/visa-spain-tall.jpg`

- Size: 700 x 900 (7:9 portrait), generate at 1400 x 1800
- Prompt: Sagrada Família towers in Barcelona against a clear blue sky, golden side light, vertical composition. Portrait frame, landmark in the middle third, sky at the top; keep the bottom fifth calm because a label can sit under it. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### Germany

#### `apps/web/public/images/visas/visa-germany.jpg`

- Size: 900 x 675 (4:3), generate at 1800 x 1350
- Prompt: Brandenburg Gate in Berlin at blue hour, lit columns, empty square, landscape composition. Landscape frame, landmark centred with breathing room on every side; the card crops it to 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/visas/visa-germany-tall.jpg`

- Size: 700 x 900 (7:9 portrait), generate at 1400 x 1800
- Prompt: Brandenburg Gate in Berlin at blue hour, lit columns, empty square, vertical composition. Portrait frame, landmark in the middle third, sky at the top; keep the bottom fifth calm because a label can sit under it. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### Netherlands

#### `apps/web/public/images/visas/visa-netherlands.jpg`

- Size: 900 x 675 (4:3), generate at 1800 x 1350
- Prompt: Amsterdam canal houses with gabled facades reflected in a still canal, an empty bridge, golden hour, landscape composition. Landscape frame, landmark centred with breathing room on every side; the card crops it to 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/visas/visa-netherlands-tall.jpg`

- Size: 700 x 900 (7:9 portrait), generate at 1400 x 1800
- Prompt: Amsterdam canal houses with gabled facades reflected in a still canal, an empty bridge, golden hour, vertical composition. Portrait frame, landmark in the middle third, sky at the top; keep the bottom fifth calm because a label can sit under it. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### Switzerland

#### `apps/web/public/images/visas/visa-switzerland.jpg`

- Size: 900 x 675 (4:3), generate at 1800 x 1350
- Prompt: The Matterhorn at sunrise with the summit glowing pink above Zermatt valley, landscape composition. Landscape frame, landmark centred with breathing room on every side; the card crops it to 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/visas/visa-switzerland-tall.jpg`

- Size: 700 x 900 (7:9 portrait), generate at 1400 x 1800
- Prompt: The Matterhorn at sunrise with the summit glowing pink above Zermatt valley, vertical composition. Portrait frame, landmark in the middle third, sky at the top; keep the bottom fifth calm because a label can sit under it. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### Greece

#### `apps/web/public/images/visas/visa-greece.jpg`

- Size: 900 x 675 (4:3), generate at 1800 x 1350
- Prompt: Santorini caldera with white houses and blue domes above the Aegean at sunset, landscape composition. Landscape frame, landmark centred with breathing room on every side; the card crops it to 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/visas/visa-greece-tall.jpg`

- Size: 700 x 900 (7:9 portrait), generate at 1400 x 1800
- Prompt: Santorini caldera with white houses and blue domes above the Aegean at sunset, vertical composition. Portrait frame, landmark in the middle third, sky at the top; keep the bottom fifth calm because a label can sit under it. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### Austria

#### `apps/web/public/images/visas/visa-austria.jpg`

- Size: 900 x 675 (4:3), generate at 1800 x 1350
- Prompt: Schönbrunn Palace in Vienna with formal gardens and fountain, clear morning, landscape composition. Landscape frame, landmark centred with breathing room on every side; the card crops it to 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/visas/visa-austria-tall.jpg`

- Size: 700 x 900 (7:9 portrait), generate at 1400 x 1800
- Prompt: Schönbrunn Palace in Vienna with formal gardens and fountain, clear morning, vertical composition. Portrait frame, landmark in the middle third, sky at the top; keep the bottom fifth calm because a label can sit under it. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### Portugal

#### `apps/web/public/images/visas/visa-portugal.jpg`

- Size: 900 x 675 (4:3), generate at 1800 x 1350
- Prompt: Belém Tower in Lisbon on the Tagus river at golden hour, landscape composition. Landscape frame, landmark centred with breathing room on every side; the card crops it to 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/visas/visa-portugal-tall.jpg`

- Size: 700 x 900 (7:9 portrait), generate at 1400 x 1800
- Prompt: Belém Tower in Lisbon on the Tagus river at golden hour, vertical composition. Portrait frame, landmark in the middle third, sky at the top; keep the bottom fifth calm because a label can sit under it. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### Sweden

#### `apps/web/public/images/visas/visa-sweden.jpg`

- Size: 900 x 675 (4:3), generate at 1800 x 1350
- Prompt: Gamla Stan in Stockholm: colourful merchant houses on the waterfront at blue hour, landscape composition. Landscape frame, landmark centred with breathing room on every side; the card crops it to 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/visas/visa-sweden-tall.jpg`

- Size: 700 x 900 (7:9 portrait), generate at 1400 x 1800
- Prompt: Gamla Stan in Stockholm: colourful merchant houses on the waterfront at blue hour, vertical composition. Portrait frame, landmark in the middle third, sky at the top; keep the bottom fifth calm because a label can sit under it. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### Norway

#### `apps/web/public/images/visas/visa-norway.jpg`

- Size: 900 x 675 (4:3), generate at 1800 x 1350
- Prompt: Norwegian fjord with steep cliffs and a waterfall, still water, summer light, landscape composition. Landscape frame, landmark centred with breathing room on every side; the card crops it to 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/visas/visa-norway-tall.jpg`

- Size: 700 x 900 (7:9 portrait), generate at 1400 x 1800
- Prompt: Norwegian fjord with steep cliffs and a waterfall, still water, summer light, vertical composition. Portrait frame, landmark in the middle third, sky at the top; keep the bottom fifth calm because a label can sit under it. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### Finland

#### `apps/web/public/images/visas/visa-finland.jpg`

- Size: 900 x 675 (4:3), generate at 1800 x 1350
- Prompt: Helsinki harbour with the white Helsinki Cathedral on the skyline, calm sea, soft evening light, landscape composition. Landscape frame, landmark centred with breathing room on every side; the card crops it to 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/visas/visa-finland-tall.jpg`

- Size: 700 x 900 (7:9 portrait), generate at 1400 x 1800
- Prompt: Helsinki harbour with the white Helsinki Cathedral on the skyline, calm sea, soft evening light, vertical composition. Portrait frame, landmark in the middle third, sky at the top; keep the bottom fifth calm because a label can sit under it. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### Denmark

#### `apps/web/public/images/visas/visa-denmark.jpg`

- Size: 900 x 675 (4:3), generate at 1800 x 1350
- Prompt: Nyhavn in Copenhagen: colourful townhouses and wooden boats along the canal, morning light, landscape composition. Landscape frame, landmark centred with breathing room on every side; the card crops it to 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/visas/visa-denmark-tall.jpg`

- Size: 700 x 900 (7:9 portrait), generate at 1400 x 1800
- Prompt: Nyhavn in Copenhagen: colourful townhouses and wooden boats along the canal, morning light, vertical composition. Portrait frame, landmark in the middle third, sky at the top; keep the bottom fifth calm because a label can sit under it. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### Czech Republic

#### `apps/web/public/images/visas/visa-czechrepublic.jpg`

- Size: 900 x 675 (4:3), generate at 1800 x 1350
- Prompt: Charles Bridge and Prague Castle over the Vltava at sunrise, mist on the river, landscape composition. Landscape frame, landmark centred with breathing room on every side; the card crops it to 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/visas/visa-czechrepublic-tall.jpg`

- Size: 700 x 900 (7:9 portrait), generate at 1400 x 1800
- Prompt: Charles Bridge and Prague Castle over the Vltava at sunrise, mist on the river, vertical composition. Portrait frame, landmark in the middle third, sky at the top; keep the bottom fifth calm because a label can sit under it. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### Iceland

#### `apps/web/public/images/visas/visa-iceland.jpg`

- Size: 900 x 675 (4:3), generate at 1800 x 1350
- Prompt: Icelandic black-sand coastline with sea stacks (Reynisdrangar) and rolling surf, moody sky, landscape composition. Landscape frame, landmark centred with breathing room on every side; the card crops it to 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/visas/visa-iceland-tall.jpg`

- Size: 700 x 900 (7:9 portrait), generate at 1400 x 1800
- Prompt: Icelandic black-sand coastline with sea stacks (Reynisdrangar) and rolling surf, moody sky, vertical composition. Portrait frame, landmark in the middle third, sky at the top; keep the bottom fifth calm because a label can sit under it. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### Belgium

#### `apps/web/public/images/visas/visa-belgium.jpg`

- Size: 900 x 675 (4:3), generate at 1800 x 1350
- Prompt: Grand Place in Brussels with ornate gilded guildhalls at blue hour, empty square, landscape composition. Landscape frame, landmark centred with breathing room on every side; the card crops it to 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/visas/visa-belgium-tall.jpg`

- Size: 700 x 900 (7:9 portrait), generate at 1400 x 1800
- Prompt: Grand Place in Brussels with ornate gilded guildhalls at blue hour, empty square, vertical composition. Portrait frame, landmark in the middle third, sky at the top; keep the bottom fifth calm because a label can sit under it. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### New Zealand

#### `apps/web/public/images/visas/visa-newzealand.jpg`

- Size: 900 x 675 (4:3), generate at 1800 x 1350
- Prompt: Milford Sound with Mitre Peak above dark still water, landscape composition. Landscape frame, landmark centred with breathing room on every side; the card crops it to 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/visas/visa-newzealand-tall.jpg`

- Size: 700 x 900 (7:9 portrait), generate at 1400 x 1800
- Prompt: Milford Sound with Mitre Peak above dark still water, vertical composition. Portrait frame, landmark in the middle third, sky at the top; keep the bottom fifth calm because a label can sit under it. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### Russia

#### `apps/web/public/images/visas/visa-russia.jpg`

- Size: 900 x 675 (4:3), generate at 1800 x 1350
- Prompt: Saint Basil's Cathedral domes on Red Square at blue hour, landscape composition. Landscape frame, landmark centred with breathing room on every side; the card crops it to 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/visas/visa-russia-tall.jpg`

- Size: 700 x 900 (7:9 portrait), generate at 1400 x 1800
- Prompt: Saint Basil's Cathedral domes on Red Square at blue hour, vertical composition. Portrait frame, landmark in the middle third, sky at the top; keep the bottom fifth calm because a label can sit under it. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

### Saudi Arabia (Umrah)

#### `apps/web/public/images/visas/visa-umrah.jpg`

- Size: 900 x 675 (4:3), generate at 1800 x 1350
- Prompt: Architectural detail of a grand mosque courtyard at dawn: marble floor, rows of carved arches and brass lanterns, warm soft light. Do not depict the Kaaba or identifiable holy-site interiors; a licensed real photograph is the better choice for this one, landscape composition. Landscape frame, landmark centred with breathing room on every side; the card crops it to 16:10. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/visas/visa-umrah-tall.jpg`

- Size: 700 x 900 (7:9 portrait), generate at 1400 x 1800
- Prompt: Architectural detail of a grand mosque courtyard at dawn: marble floor, rows of carved arches and brass lanterns, warm soft light. Do not depict the Kaaba or identifiable holy-site interiors; a licensed real photograph is the better choice for this one, vertical composition. Portrait frame, landmark in the middle third, sky at the top; keep the bottom fifth calm because a label can sit under it. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

## 3. Service and page photos

#### `apps/web/public/images/places/cta-help.jpg`

- Size: 1600 x 900 (16:9), generate at 3200 x 1800
- Used on: home page 'Flights, hotels and insurance' band (Flights card) and the Flights page
- Prompt: An aircraft wing over a sea of soft clouds at sunrise seen from a window seat, warm light on the wing, deep blue sky above. Wide frame, subject in the right half, quiet left half. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/visas/visa-boarding.jpg`

- Size: 1600 x 900 (16:9), generate at 3200 x 1800
- Used on: home page 'Flights, hotels and insurance' band (Insurance card) and the Travel insurance page
- Prompt: A single unbranded navy canvas weekender bag with plain stitched handles rests on the right side of a long oak bench beside a tall terminal window. Outside, a soft blue horizon and far-off hills dissolve into morning haze. The left half holds soft window light and quiet negative space. Empty architecture, no airplanes in sight. The textile has no leather patches, luggage tags or metal nameplates. Wide frame, subject in the right half, quiet left half. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

#### `apps/web/public/images/places/intro-planning.jpg`

- Size: 800 x 820 (about 1:1), generate at 1600 x 1640
- Used on: About page, beside the team story
- Prompt: A pale limestone arch on an empty Mediterranean terrace frames a turquoise cove and receding headlands. A real olive branch reaches in from the upper left, catching the pale morning sun, with the rugged coast and open water centred in the arch. Only weathered stone, olive leaves, unbuilt coastline, water and sky are visible. No furniture or personal items. Near-square frame, subject centred, soft background. High-end cinematic travel photograph, full-frame camera, natural light, true-to-life colour with a clean cool-blue bias, deep clear skies, gentle contrast, fine detail, subtle film grain, calm and spacious composition. No people, no crowds, no silhouettes, no text, no readable signs, no logos, no flags with writing, no watermarks, no frames, no borders.

The Hotels page and the home page Hotels card use `apps/web/public/images/destinations/switzerland-1.jpg` (section 1).

## 4. Home hero (restore the current photo, don't replace it)

This one is an edit, not a new image. Give the current file to an image editor or upscaler that takes a reference photo (image-to-image, low "creativity" or "resemblance" set high) and keep the exact framing: the page positions the headline, glass pillars and enquiry bar around this shot. It is the only photo on the site with a person in it, so the no-people rule does not apply here.

#### `apps/web/public/images/hero/airport-runner.jpg`

- The original photograph measured 1672 x 941. The approved site image measures 3344 x 1882 and keeps the aircraft softly out of focus behind the sharp traveller and suitcase.
- Size: 3344 x 1882 (the same ratio, twice the size). Upscale 4x to 6688 x 3764, fix, then resize down. Save as JPEG quality 85 under the same name.
- Used on: the home page hero (desktop and phone; the phone crops to the traveller at about 75% from the left)
- Prompt: Restore and upscale this exact photograph. Keep the composition, framing, crop, camera angle, pose, timing, colours and lighting exactly as they are. Do not move, add, remove or restyle anything. A woman with long dark wavy hair blown back, dark sunglasses and a warm smile strides right across a bright airport terminal, pulling a coral-red hard-shell suitcase behind her with her right hand, her left arm swinging forward. She wears a long coral-red coat open over a white top, wide-leg cream trousers and white trainers, with a cream leather shoulder bag. Behind her is a wall of tall glass windows with slim steel mullions, a blue sky with soft clouds and a low pink sunrise on the left, two control towers, a terminal building with warm lights and a plane climbing at the upper right. Motion-blurred travellers walk past the windows and a glossy floor reflects the suitcase and the light. Fix imperfections only: natural hands with five correctly shaped fingers, a clean grip on the suitcase handle, the telescopic handle meeting the case straight and seated properly, round wheels that sit on the floor, symmetrical sunglasses, a natural face, eyes and teeth, real hair strands instead of smeared clumps, clean fabric folds and seams on the coat and trousers, matching shoes with real laces and soles, straight window mullions and level horizon lines, a plausible aircraft shape, reflections that line up with what casts them and no stray halos or warped edges. Make it more photorealistic: real skin texture with pores and no plastic smoothing, real fabric weave, a ribbed hard-shell suitcase with fine scuffs, crisp detail on the sharp subject, natural lens depth of field and motion blur kept where it is now, true-to-life colour, gentle contrast and a fine, even film grain. Sharp, high resolution, shot on a full-frame camera with a 50mm lens. No text, no logos, no watermark, no border.
- Negative prompt: reframing, cropping, zooming, changing the pose, new objects, extra people, extra fingers, fused fingers, warped hands, distorted face, crossed eyes, asymmetric sunglasses, broken suitcase handle, floating wheels, bent window frames, extra planes, changed colours, colour shift, oversharpening, HDR halos, waxy skin, plastic look, painterly, illustration, 3D render, cartoon, text, logo, watermark, border
- Check after: lay the new file over the old one at 50% opacity. The edges of the woman, the suitcase, the window mullions and the towers should line up. If anything has moved, lower the creativity setting and run it again.

## Removed photos

No page showed these files, so they were deleted when the new photos went in:

- `images/packages/*` (16 files)
- `images/places/blog-bali.jpg`, `blog-bangkok.jpg`, `blog-thailand.jpg`, `destination-asia.jpg`, `destination-bangkok.jpg`, `destination-banner.jpg`, `destination-europe.jpg`, `destination-maldives.jpg`, `intro-passport.jpg`
- `images/visas/visa-collage.jpg`

Total to generate: 96 images, plus the hero fix-up in section 4.
