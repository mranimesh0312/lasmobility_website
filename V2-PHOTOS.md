# Pictures: website v2

Two parts. Part 1 covers the home page hero, which is finished. Part 2 lists every photograph the site still needs from you.

## Part 1. The hero pictures

**What you have now.** I could not take photographs, and I did not use an image generator. The hero city and the vehicles are 3D renders that I built and rendered inside this project (`scripts/hero/`). They look like a clean architectural model at dusk. They do not pass for a photograph. Everything is original: no stock, no real building, no real logo.

To change the scene, edit `scripts/hero/world.mjs` and run `node scripts/hero/render.mjs all`. The picture, the vehicles and the lanes they drive on are rebuilt together.

If you want a photograph or a studio render in their place, give the briefs below to the photographer or 3D artist. The files must keep the same names, sizes and viewpoint, because the vehicles are drawn on top of the city by position.

### 1.1 The city

| | |
|---|---|
| Subject | A business district in an Indian city, seen from the air at dusk. Glass office towers, older four to six storey blocks, a park, one warehouse with a loading yard, parked cars, street trees. Dense low housing around the edges. |
| Roads | Two avenues that cross near the middle. One has three lanes each way and a planted median; the other has two lanes each way. Side streets around four blocks. Zebra crossings at junctions. Traffic keeps left. |
| Must be empty | No moving vehicles on the roads and no people. The site draws its own vehicles. |
| Must not show | Real company names, logos, number plates, hoardings, landmarks or any text. |
| Viewpoint | High and steady, as from a drone: looking north-east, 35° above the horizon. No perspective (a parallel projection, or a lens of 200 mm or longer from far away), so a truck is the same size everywhere in the frame. |
| Light | Sun low in the west-north-west (compass 292°), 13° above the horizon. Long shadows falling east. Warm light on west faces, cool shade elsewhere. A few lit windows; street lights not yet on. |
| Colour | Shadows near `#0f2329`, roads dark grey-teal, warm sand on sunlit walls. No strong blue sky; the sky is out of frame. |
| Scale | Wide view 6.4 pixels per metre at 2400 px. Tall view 6.2 pixels per metre at 1080 px. |

Files, all in `public/v2/hero/`, each as AVIF and WebP:

| File | Pixels | Shape | Used on | Weight now (AVIF / WebP) |
|---|---|---|---|---|
| `city-wide-2400` | 2400 × 1350 | 16:9 landscape | Large desktop screens | 303 KB / 491 KB |
| `city-wide-1600` | 1600 × 900 | 16:9 landscape | Laptops and tablets | 189 KB / 281 KB |
| `city-tall-1080` | 1080 × 1620 | 2:3 portrait | Large phones | 91 KB / 154 KB |
| `city-tall-720` | 720 × 1080 | 2:3 portrait | Phones | 56 KB / 88 KB |

The tall picture is its own framing of the same district (centred further north-east), not a crop of the wide one.

Weight limit for a replacement: no heavier than the files above. The phone picture must stay under 100 KB.

### 1.2 The cover layer

| | |
|---|---|
| What it is | The same picture with everything removed except the parts a vehicle can pass behind: the near walls of buildings beside the roads, tree crowns, the median planting. Transparent everywhere else. |
| Why | It is laid over the moving vehicles so a truck disappears behind a tower instead of driving over it. |
| Must match | Pixel for pixel with the city picture of the same size. |
| Files | `over-wide-2400`, `over-wide-1600`, `over-tall-1080`, `over-tall-720`, AVIF and WebP with transparency. Now 13 to 20 KB (AVIF) and 18 to 30 KB (WebP) each. |

### 1.3 The vehicles

Five vehicles, each drawn from the same viewpoint as the city, at 32 headings (one every 11.25°, a full turn), once in shade and once in sunlight. That is 64 drawings per vehicle, set out in a sheet of 8 columns by 8 rows on a transparent background.

| Vehicle | Real size (length × width × height) | Sheet at full size | One cell | Half-size sheet | Weight now, full / half (AVIF) |
|---|---|---|---|---|---|
| Truck (box body) | 9.4 × 2.5 × 3.75 m | 1216 × 1056 | 152 × 132 | 608 × 528 | 64 KB / 42 KB |
| Reefer truck (white insulated body, cooling unit over the cab) | 9.4 × 2.5 × 3.85 m | 1216 × 1072 | 152 × 134 | 608 × 536 | 62 KB / 42 KB |
| Bus | 11.8 × 2.55 × 3.35 m | 1456 × 1168 | 182 × 146 | 728 × 584 | 68 KB / 45 KB |
| Van | 5.5 × 2.02 × 2.55 m | 816 × 736 | 102 × 92 | 408 × 368 | 39 KB / 27 KB |
| Car | 4.2 × 1.76 × 1.5 m | 672 × 560 | 84 × 70 | 336 × 280 | 29 KB / 20 KB |

| | |
|---|---|
| Scale | 12.8 pixels per metre at full size, 6.4 at half size. |
| Viewpoint and light | Exactly as the city: 35° above the horizon; sun from compass 292°, 13° high. |
| Order in the sheet | Heading 0 first, turning in equal steps, left to right and top to bottom. The first four rows are the vehicle in shade, the last four in sunlight. |
| Each drawing | The whole vehicle with its own soft shadow on the ground, centred in its cell, nothing cut off. No logo, no number plate text, no driver visible. |
| Indian details | Right-hand drive. Truck and bus shapes common on Indian roads. Plain liveries: white, sand, deep teal. |
| Files | `truck@2`, `truck@1`, `reefer@2`, `reefer@1`, `bus@2`, `bus@1`, `van@2`, `van@1`, `car@2`, `car@1`, AVIF and WebP with transparency. "@2" is full size, "@1" half size. |

### 1.4 How the hero loads

The city picture is part of the page itself, so it appears first. The vehicles and the code that moves them load after it. A phone is offered the 720 px and 1080 px pictures, never the desktop files, and screens that need less detail load the half-size vehicle sheets.

### 1.5 The picture shown when a link is shared

`public/og/las-mobility.png`, 1200 × 630, landscape: the hero city with the logo and one line of text. Made by `node scripts/og/make.mjs`. Run it again if the hero or the logo changes.

### 1.6 The stills on the two 3D tour pages

`/experience` and `/rent360/experience` show a still picture until the visitor presses "Start the 3D tour". These are not photographs either: each is a frame taken from the tour itself, so the still and the first moment of the tour match.

| File (in `public/v2/experience`) | Page | Shape | Sizes | Weight (AVIF) |
|---|---|---|---|---|
| `platform-wide` | `/experience` on desktop and tablet | Landscape, 16:10 | 960 × 600, 1600 × 1000, 2400 × 1500 | 7 to 19 KB |
| `platform-tall` | `/experience` on phones | Landscape, 4:3 | 640 × 480, 960 × 720, 1280 × 960 | 9 to 19 KB |
| `rental-road` | `/rent360/experience` | Landscape, about 11:8 | 640 × 464, 960 × 696, 1600 × 1161 | 7 to 19 KB |

Each comes as AVIF and WebP. If a tour's opening scene is changed, its still has to be taken again, or the picture will jump when the tour starts.

## Part 2. Photographs the site needs from you

The new site uses no stock photography. Where a real photograph belongs, the page keeps a frame for it. A visitor never sees an empty frame: until the photograph arrives, the page closes up around it and reads whole. On a development server the frame shows its brief, so the photographer can stand in front of the page and see what goes where.

Fifteen photographs, on seven pages. The About page is the one that depends on them most: it is designed to be led by photography, and today it opens on the company record instead.

| # | Page | Where on the page | Subject | Size (pixels) | Orientation |
|---|---|---|---|---|---|
| 1 | `/about` | First screen, full width | The team together at the office, standing or at work, in daylight, with the room visible behind them. Keep the top left quarter calm (the headline sits near it). | 2400 × 1200 | Landscape |
| 2 | `/about` | "How we work with a fleet" | A technician fitting a tracker in a vehicle's cab: hands, the device and its wiring, the dashboard behind. | 1600 × 1067 | Landscape |
| 3 to 6 | `/about` | "The people" (four frames) | A portrait of a founder or team lead: head and shoulders, at their own desk or in the workshop, natural light, looking at the camera. All four with the same framing, light and background. | 800 × 1000 each | Portrait |
| 7 | `/about` | "The office" | The office from the street or at its entrance, in daylight, with the building number or the company sign readable. | 1600 × 1067 | Landscape |
| 8 | `/about` | "Customers" | A named customer's vehicles in their yard or on the road, with one of their people in frame if they agree. Needs the customer's written permission. | 1600 × 1067 | Landscape |
| 9 | `/about/mission` | Beside the statement | One person from the team at their desk with the live map on the screen, seen from the side. Daylight, the office behind. | 1600 × 2000 | Portrait |
| 10 | `/about/technology` | Beside the heading | A tracker in a technician's hand beside the open dashboard it is about to go behind: device, connector and antenna leads sharp, the cab out of focus. | 1600 × 1067 | Landscape |
| 11 | `/about/fleet-intelligence` | Beside "What you can do with a report" | A fleet manager at their desk reading a printed report, pen in hand, the same report open on the screen beside them. | 1200 × 1500 | Portrait |
| 12 | `/about/why-las-mobility` | Beside the heading | A demo call in progress, over the shoulder: the shared live map and the person's profile both in frame. Daylight. | 1600 × 1067 | Landscape |
| 13 | `/about/partners` | Beside the heading | The hardware laid out on a workbench, seen from above: one tracker of each make, a fuel level probe, a temperature probe, a driver key with its reader, and a relay, each clearly apart. Even light, plain surface. | 1600 × 1067 | Landscape |
| 14 | `/careers` | "How we work" | Three or four of the team at their desks or around one table, mid-task, in daylight, with the room visible. | 1600 × 1067 | Landscape |
| 15 | `/careers` | "How we work" | The working room itself, seen from the door or a corner: desks and meeting table in frame, with or without people. | 1600 × 1067 | Landscape |

### Rules for every photograph

- **Real, and yours.** Your people, your office, your hardware, your customers' vehicles. No library pictures.
- **Consent.** Everyone in frame has agreed to appear. A customer's name, logo, vehicle or number plate appears only with that customer's written permission.
- **Screens.** Any screen in frame shows demo data only. No customer names, vehicle numbers or driver names that can be read.
- **Keep out of frame:** other companies' logos, stickers of tracker makes the platform does not read, retail packaging, readable whiteboards.
- **Avoid:** posed handshakes, people smiling at a laptop, pointing at a monitor, headset call-centre poses, studio backdrops, cut-outs.
- **Light and colour.** Daylight where possible. Natural colour, no filters. The site's own colours are dark teal and pale mist, so calm, neutral rooms sit best.
- **Files.** Send the camera originals, at least the size in the table (larger is fine), as JPEG at high quality or as raw files. I crop to the shape, make the AVIF and WebP copies and the smaller phone sizes, and write the description for screen readers.

### Not photographs, but worth having

- **Product screenshots.** The AI page, the Rent360 walk-through and the feature pages draw the product's screens in HTML with example data, so nothing is cropped or blurred. If you would rather show real screenshots, I need them from a demo account with no customer data: the five AI screens, the seven Rent360 steps, and the live map.
- **The Rent360 film.** Kept as it is. See `V2-NEEDS.md`, decision 5.
