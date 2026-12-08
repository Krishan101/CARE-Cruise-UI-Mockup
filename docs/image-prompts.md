# CARE Cruise landing page: image prompts for Gemini

Thirteen images: seven stateroom types and six onboard venues. Generate one image per prompt and keep the file names below, then upload all thirteen together.

## How the Gemini watermark gets cropped

Gemini places a small sparkle mark in the **bottom-right corner**. Every image on the landing page is shown as a **tall portrait crop taken from the left side** of a wide landscape image, so the right side of each image is never shown. To make that work:

1. **Always generate in landscape, 16:9.** If Gemini offers an aspect ratio, pick 16:9 (wide). If it does not, the prompts ask for it.
2. **Every prompt keeps the subject in the left 55% of the frame** and fills the right third with plain, unimportant background (wall, sea, sky, floor). That right third, watermark included, is cut off.
3. Check each result before you keep it: the main subject (bed, pool, stage, bar) must sit clearly left of centre. If it sits in the middle or on the right, regenerate.

You do not need to crop anything yourself. Upload the full images; I crop, resize and compress them.

## Shared style (already included in every prompt below)

Every prompt starts with the same style sentence so the thirteen images look like one ship and one photo shoot:

> Photoreal interior photograph for a luxury cruise line, shot on a full-frame camera with a 24mm lens at eye level, soft warm evening light, calm and uncluttered, colour palette of deep navy blue, warm brass and gold accents, ivory and white, natural teak wood. No people, no text, no logos, no signage, no brand names anywhere in the image.

And ends with the same framing sentence:

> Wide 16:9 landscape composition. Place the main subject in the left half of the frame, with the centre of interest about one third in from the left edge. Keep the right third of the frame calm and empty, showing only plain wall, window, sea or floor, with nothing important in it.

---

## Part 1: Staterooms (7 images)

### 1. `stateroom-haven-suite.jpg`: The Haven Suite (the largest)

```
Photoreal interior photograph for a luxury cruise line, shot on a full-frame camera with a 24mm lens at eye level, soft warm evening light, calm and uncluttered, colour palette of deep navy blue, warm brass and gold accents, ivory and white, natural teak wood. No people, no text, no logos, no signage, no brand names anywhere in the image.

The most luxurious suite on a cruise ship: a spacious living room with a deep navy velvet sofa, a low walnut coffee table with a brass tray, and through an open doorway a king bed with ivory linen. Floor-to-ceiling glass doors open onto a wide private balcony with two teak loungers and the open sea at sunset beyond.

Wide 16:9 landscape composition. Place the main subject in the left half of the frame, with the centre of interest about one third in from the left edge. Keep the right third of the frame calm and empty, showing only plain wall, window, sea or floor, with nothing important in it.
```

### 2. `stateroom-club-balcony.jpg`: Club Balcony Suite

```
Photoreal interior photograph for a luxury cruise line, shot on a full-frame camera with a 24mm lens at eye level, soft warm evening light, calm and uncluttered, colour palette of deep navy blue, warm brass and gold accents, ivory and white, natural teak wood. No people, no text, no logos, no signage, no brand names anywhere in the image.

A refined cruise ship suite: a king bed with ivory linen and a navy throw, a small sitting area with two armchairs, brass reading lamps, and sliding glass doors to a private balcony with a glass railing and the calm sea beyond.

Wide 16:9 landscape composition. Place the main subject in the left half of the frame, with the centre of interest about one third in from the left edge. Keep the right third of the frame calm and empty, showing only plain wall, window, sea or floor, with nothing important in it.
```

### 3. `stateroom-family-large-balcony.jpg`: Family Large Balcony (sleeps six)

```
Photoreal interior photograph for a luxury cruise line, shot on a full-frame camera with a 24mm lens at eye level, soft warm evening light, calm and uncluttered, colour palette of deep navy blue, warm brass and gold accents, ivory and white, natural teak wood. No people, no text, no logos, no signage, no brand names anywhere in the image.

A generous family cabin on a cruise ship: a queen bed with ivory linen, a navy sofa that converts to a bed, two neatly made upper bunks folded against the wall, soft toys tidily on a shelf, and glass doors to a wide balcony overlooking the sea.

Wide 16:9 landscape composition. Place the main subject in the left half of the frame, with the centre of interest about one third in from the left edge. Keep the right third of the frame calm and empty, showing only plain wall, window, sea or floor, with nothing important in it.
```

### 4. `stateroom-family-balcony.jpg`: Family Balcony (sleeps four)

```
Photoreal interior photograph for a luxury cruise line, shot on a full-frame camera with a 24mm lens at eye level, soft warm evening light, calm and uncluttered, colour palette of deep navy blue, warm brass and gold accents, ivory and white, natural teak wood. No people, no text, no logos, no signage, no brand names anywhere in the image.

A bright family cabin on a cruise ship: two twin beds pushed together with ivory linen, a navy convertible sofa, a small teak desk, and a glass door opening onto a private balcony with two chairs and the open sea.

Wide 16:9 landscape composition. Place the main subject in the left half of the frame, with the centre of interest about one third in from the left edge. Keep the right third of the frame calm and empty, showing only plain wall, window, sea or floor, with nothing important in it.
```

### 5. `stateroom-oceanview.jpg`: Oceanview (window, no balcony)

```
Photoreal interior photograph for a luxury cruise line, shot on a full-frame camera with a 24mm lens at eye level, soft warm evening light, calm and uncluttered, colour palette of deep navy blue, warm brass and gold accents, ivory and white, natural teak wood. No people, no text, no logos, no signage, no brand names anywhere in the image.

A comfortable cruise ship cabin with a large picture window looking out to the sea: a queen bed with ivory linen and a navy runner, a brass wall lamp, a small teak vanity. The window is fixed glass, there is no balcony.

Wide 16:9 landscape composition. Place the main subject in the left half of the frame, with the centre of interest about one third in from the left edge. Keep the right third of the frame calm and empty, showing only plain wall, window, sea or floor, with nothing important in it.
```

### 6. `stateroom-inside.jpg`: Inside (no window)

```
Photoreal interior photograph for a luxury cruise line, shot on a full-frame camera with a 24mm lens at eye level, soft warm evening light, calm and uncluttered, colour palette of deep navy blue, warm brass and gold accents, ivory and white, natural teak wood. No people, no text, no logos, no signage, no brand names anywhere in the image.

A cosy inside cabin on a cruise ship with no window: a queen bed with ivory linen, a navy upholstered headboard, warm brass sconces, a framed abstract sea painting above the bed, and soft indirect lighting. Snug but elegant.

Wide 16:9 landscape composition. Place the main subject in the left half of the frame, with the centre of interest about one third in from the left edge. Keep the right third of the frame calm and empty, showing only plain wall, window, sea or floor, with nothing important in it.
```

### 7. `stateroom-studio.jpg`: Studio (for one guest)

```
Photoreal interior photograph for a luxury cruise line, shot on a full-frame camera with a 24mm lens at eye level, soft warm evening light, calm and uncluttered, colour palette of deep navy blue, warm brass and gold accents, ivory and white, natural teak wood. No people, no text, no logos, no signage, no brand names anywhere in the image.

A compact studio cabin for one guest on a cruise ship: a single bed with ivory linen and a navy cushion, a fold-down teak desk with a brass lamp, a round porthole-style mirror, and smart built-in storage. Small, tidy and well designed.

Wide 16:9 landscape composition. Place the main subject in the left half of the frame, with the centre of interest about one third in from the left edge. Keep the right third of the frame calm and empty, showing only plain wall, window, sea or floor, with nothing important in it.
```

---

## Part 2: Onboard venues (6 images)

### 8. `venue-dining-room.jpg`: Main dining room

```
Photoreal interior photograph for a luxury cruise line, shot on a full-frame camera with a 24mm lens at eye level, soft warm evening light, calm and uncluttered, colour palette of deep navy blue, warm brass and gold accents, ivory and white, natural teak wood. No people, no text, no logos, no signage, no brand names anywhere in the image.

An elegant main dining room on a cruise ship at dinner time: round tables set with ivory cloths, crystal glasses and brass candle holders, navy velvet chairs, a softly glowing brass chandelier, and tall windows showing the sea at dusk.

Wide 16:9 landscape composition. Place the main subject in the left half of the frame, with the centre of interest about one third in from the left edge. Keep the right third of the frame calm and empty, showing only plain wall, window, sea or floor, with nothing important in it.
```

### 9. `venue-pool-deck.jpg`: Pool deck

```
Photoreal photograph for a luxury cruise line, shot on a full-frame camera with a 24mm lens at eye level, soft warm golden-hour light, calm and uncluttered, colour palette of deep navy blue, warm brass and gold accents, ivory and white, natural teak wood. No people, no text, no logos, no signage, no brand names anywhere in the image.

The pool deck on top of a cruise ship at golden hour: a turquoise pool with a teak surround, rows of white loungers with navy cushions, folded navy parasols, and the open sea and a low sun beyond the glass railing.

Wide 16:9 landscape composition. Place the main subject in the left half of the frame, with the centre of interest about one third in from the left edge. Keep the right third of the frame calm and empty, showing only plain sky, sea or deck floor, with nothing important in it.
```

### 10. `venue-theatre.jpg`: Theatre

```
Photoreal interior photograph for a luxury cruise line, shot on a full-frame camera with a 24mm lens at eye level, soft warm low light, calm and uncluttered, colour palette of deep navy blue, warm brass and gold accents, ivory and white. No people, no text, no logos, no signage, no brand names anywhere in the image.

The theatre on a cruise ship before the show: a stage with a deep navy velvet curtain lit by warm spotlights, curved rows of navy seats with brass details, and a softly lit balcony level. Empty and quiet, just before the doors open.

Wide 16:9 landscape composition. Place the main subject in the left half of the frame, with the centre of interest about one third in from the left edge. Keep the right third of the frame calm and dim, showing only plain wall or seats in shadow, with nothing important in it.
```

### 11. `venue-spa.jpg`: Spa

```
Photoreal interior photograph for a luxury cruise line, shot on a full-frame camera with a 24mm lens at eye level, soft warm natural light, calm and uncluttered, colour palette of deep navy blue, warm brass accents, ivory, white stone and natural teak wood. No people, no text, no logos, no signage, no brand names anywhere in the image.

A serene spa on a cruise ship: a heated stone relaxation pool, two ivory loungers with folded towels, a small brass bowl of white orchids, and a wall of glass looking out over the calm sea.

Wide 16:9 landscape composition. Place the main subject in the left half of the frame, with the centre of interest about one third in from the left edge. Keep the right third of the frame calm and empty, showing only plain wall, window or sea, with nothing important in it.
```

### 12. `venue-bar.jpg`: Lounge bar

```
Photoreal interior photograph for a luxury cruise line, shot on a full-frame camera with a 24mm lens at eye level, soft warm evening light, calm and uncluttered, colour palette of deep navy blue, warm brass and gold accents, ivory and white, dark walnut wood. No people, no text, no logos, no signage, no brand names anywhere in the image, and no readable labels on any bottles.

A lounge bar on a cruise ship in the evening: a curved walnut bar with a brass foot rail, navy leather bar stools, softly backlit shelves of glassware, two cocktails on the counter, and a large window with the sea at dusk.

Wide 16:9 landscape composition. Place the main subject in the left half of the frame, with the centre of interest about one third in from the left edge. Keep the right third of the frame calm and empty, showing only plain wall, window or sea, with nothing important in it.
```

### 13. `venue-kids-club.jpg`: Kids club

```
Photoreal interior photograph for a luxury cruise line, shot on a full-frame camera with a 24mm lens at eye level, soft bright daylight, calm and uncluttered, colour palette of deep navy blue, warm brass accents, ivory and white, natural light wood, with a few soft sea-blue and sand tones. No people, no text, no logos, no signage, no brand names anywhere in the image.

A bright kids club on a cruise ship: low wooden tables with crayons and paper, soft navy floor cushions, a small climbing wall, shelves of wooden toys and a big round window looking out to the sea. Tidy and inviting, nobody there yet.

Wide 16:9 landscape composition. Place the main subject in the left half of the frame, with the centre of interest about one third in from the left edge. Keep the right third of the frame calm and empty, showing only plain wall, window or floor, with nothing important in it.
```

---

## Before you upload, check each image

- [ ] Landscape (wider than tall)
- [ ] The bed, pool, stage or bar sits **left of centre**, and the right third is plain
- [ ] No people, text, logos, signs or readable bottle labels
- [ ] It looks like the same ship as the others (navy, brass, ivory, teak)

If one fails a check, regenerate that one only. Upload all thirteen with the file names above.
