# Image plan, for your approval

Written 26 December 2026.

**27 December 2026:** all 15 pictures of part B arrived from the owner, were checked and are in the project. The new set shows people, so the descriptions were written again. The old files are still in `public/images`, and `previous-images-2026-12-27.json` holds the old picture entries of the database.

- Homepage opening: `technician-ro-plant-inspection.webp`, sent by the owner on 27 December 2026 in place of the real job photo (`projects/softener-and-carbon-filter.webp`, still under Projects). The other hero picture in the first ZIP stands for the service "AMC Contract" (`services/amc-contract-ro-plant-check.webp`).
- "Why choose us" on the homepage: three more pictures from the owner (`ro-plant-consultation`, `water-softener-valve-installation`, `home-ro-purifier-service`, in `public/images/pages`).
- Part A, the real photos, is still open.

**28 December 2026:** the owner sent five more pictures (`docs/tasks/2026-12-28-ui-performance/SGT-Photos-v2.zip`, 1536 x 1024, WebP). Four are in use, all old files are kept.

- About, header: `pages/ro-plant-inspection-two-technicians.webp` in place of the red pipe (`projects/pool-filter-valves.webp`, still under Projects). Beside mission and vision: `pages/water-sample-vial-softener-vessels.webp` in place of the water cooler (still under Projects).
- Contact, header: `pages/phone-enquiry-office-desk.webp`, from 1024px only, so the form does not move down on phones.
- Service "Water Softener Sales & Service": `services/water-softener-plant-valve-service.webp` in the saved copy. The live website reads this picture from the database, so the owner replaces it in the panel: Services, Water Softener Sales & Service, Replace, with "How should it fit?" set to keep the left side, so the salt tank and both valves stay in every frame.
- Not used: `residential-ro.webp`. It shows one wall purifier with its tank and tap built in. Ours have a closed unit, a separate storage tank and their own tap.

## What we found

- **The same picture in several places.** `water-softener.webp` stands for a product and a service, so the homepage shows it twice. `commercial-ro-skid.webp` also stands for both. The 1,500 litre softener job is in the hero, in "Industries we serve" and in Completed projects.
- **Small pictures.** `industrial-ro.webp` is 450 x 350, `ro-water-purifier.webp` 420 x 420, `pressure-pump.webp` 500 x 500, and six project photos are 480 x 864. They look soft on large screens, and enlarging them does not help.
- **Another maker's name** ("WaTech") is on the commercial RO picture.
- **Services show equipment, not work.** Nobody is seen testing, installing or repairing.

## Rules

1. **Never made by AI:** completed projects, client logos, the shop, the team, certificates. These stay real photos.
2. AI pictures may only show a kind of equipment or a kind of place. They never get a caption that says we installed it, never a client's name, and never a face.
3. In "Industries we serve", an AI picture replaces the caption "Example system: ..." with "Illustration". That label now belongs to our own systems.
4. Before a picture goes live, someone who knows RO plants checks it: pipes that lead somewhere, the right number of vessels, no strange letters.
5. A real photo is always better. Part A comes first, because it brings more trust than any picture in part B.
6. Save under the file name given here: WebP, no wider than 1600 pixels (B12 is a JPEG, because apps that show shared links need it). Products, services and projects: upload in the admin panel, which makes the WebP itself. "Industries", About and FAQs: the developer puts them in.

## Keep as they are

All project photos until better ones exist, the hero photo (1600 x 1200, real job), all client logos, the logo, and the drawings in "How an installation works".

## A. Real photos to take (no AI)

| No. | Priority | Page                            | Section                      | Issue now                                                      | What to photograph                                                                                 | Size and ratio            | File name                                     | Alt text                                                                         |
| --- | -------- | ------------------------------- | ---------------------------- | -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------- | --------------------------------------------- | -------------------------------------------------------------------------------- |
| A1  | High     | About                           | "Who we are" and page header | Both photos also appear on the Projects page and the homepage. | The shop front in Sargasan, taken in the morning with the shutter open and the name board readable | 1600 x 1067, 3:2          | `shubh-global-trade-shop-sargasan.webp`       | Shubh Global Trade shop in Sargasan, Gandhinagar                                 |
| A2  | High     | About, homepage "Why choose us" | Team                         | "Trained technicians" is said but never shown.                 | Your own technicians at a job, with their permission. Side view while working, not posed           | 1600 x 1067, 3:2          | `shubh-global-trade-technicians-at-work.webp` | Shubh Global Trade technicians installing an RO system                           |
| A3  | High     | Projects, homepage              | All project photos           | Six of the ten are only 480 x 864 pixels, taken from videos.   | The same jobs again with a phone: whole system, lights on, phone held level, floor cleared         | At least 1200 x 1500, 4:5 | for example ro-100-lph-installation.webp      | What the photo shows, for example "100 LPH RO system in a steel frame on a wall" |
| A4  | Medium   | Projects                        | New group: industrial RO     | There is no photo of an industrial RO plant you installed.     | One finished industrial RO plant, from the front and from the side                                 | 1600 x 1200, 4:3          | `industrial-ro-plant-installation.webp`       | To be written from the photo                                                     |
| A5  | Low      | Contact                         | Beside the address           | No picture helps a visitor find the shop.                      | The building seen from the road, with a landmark                                                   | 1600 x 1067, 3:2          | `shubh-global-trade-aatreya-road.webp`        | Shiv Sahjananad building on Aatreya Road, Sargasan                               |

## B. Pictures for AI

To have them made, give `chatgpt-photo-brief.md` to ChatGPT: it holds the same pictures and prompts, ready to use.

Overview, then one block for each with the ready prompt.

| No. | Priority | Page                                                                                                                        | Picture                                                     | Size               |
| --- | -------- | --------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ------------------ |
| B1  | High     | Industrial RO product page, products page, homepage product card                                                            | A complete industrial RO skid in a clean Indian plant room  | 1536 x 1024, 3:2   |
| B2  | High     | Commercial RO product page, products page, homepage product card; also shown on the Industrial & Commercial RO service page | A clean, unbranded commercial RO unit on a plain background | 1536 x 1024, 3:2   |
| B3  | High     | Industrial & Commercial RO service page, services page                                                                      | Hands of a technician checking an RO plant                  | 1536 x 1024, 3:2   |
| B4  | High     | RO Water Purifier service page, services page, homepage service card                                                        | A filter change on a home purifier                          | 1536 x 1024, 3:2   |
| B5  | High     | Water Softener service page, services page, homepage service card                                                           | A hardness test beside a softener                           | 1536 x 1024, 3:2   |
| B6  | Medium   | Pressure Pump service page, services page, homepage service card                                                            | A booster pump on the terrace of an Indian building         | 1536 x 1024, 3:2   |
| B7  | Medium   | Residential RO product page, homepage service card                                                                          | Under-counter purifier with its own tap in a kitchen        | 1536 x 1024, 3:2   |
| B8  | Medium   | Homepage                                                                                                                    | Purified water in use in a commercial kitchen               | 1024 x 1280, 4:5   |
| B9  | Medium   | Homepage                                                                                                                    | A drinking water point in a hospital corridor               | 1024 x 1280, 4:5   |
| B10 | Medium   | Homepage                                                                                                                    | A process area supplied with treated water                  | 1024 x 1280, 4:5   |
| B11 | Low      | Homepage                                                                                                                    | Refill point at a school                                    | 1024 x 1280, 4:5   |
| B12 | Low      | FAQs page, and shared links to it                                                                                           | A water test kit on a table                                 | 1200 x 630, 1.91:1 |
| B13 | Medium   | Water Softener product page, products page, homepage product card                                                           | A water softener plant with its salt tank                   | 1536 x 1024, 3:2   |
| B14 | Medium   | Homepage                                                                                                                    | A drinking water point in an office pantry                  | 1024 x 1280, 4:5   |
| B15 | Medium   | Homepage                                                                                                                    | Purified water on the table of an Indian home               | 1024 x 1280, 4:5   |

### B1. A complete industrial RO skid in a clean Indian plant room

- **Page:** Industrial RO product page, products page, homepage product card
- **Section:** Opening photo and product card
- **Issue now:** `industrial-ro.webp` is only 450 x 350 pixels and looks soft on a computer, where it fills half the screen. It is also the only picture this product has.
- **Size and ratio:** 1536 x 1024, 3:2
- **File name:** `industrial-ro-plant-stainless-steel-skid.webp`
- **Alt text:** Industrial RO plant on a stainless steel frame with membrane housings, pump and control panel
- **Priority:** High

```text
An industrial reverse osmosis plant in a clean utility room of an Indian factory. A stainless steel frame carries six long white horizontal membrane housings stacked in two columns, a vertical multistage stainless steel pump, blue cartridge filter housings, round pressure gauges, rotameter flow meters and a grey control panel with a small blank screen. Two tall grey pressure vessels with valves stand behind it. White and steel pipework, green epoxy floor with a drain channel, daylight from high windows. Three-quarter view from standing height, the whole skid in the centre with space on all sides so the picture can be cropped square. Photorealistic professional commercial photography, full-frame camera, 35mm lens, f/5.6, natural light, true colours, sharp equipment with correct pipe joints and believable gauges. No text, labels, logos, brand names, certificates, watermarks or readable signs. No lens flare, no glowing water effects, no artificial or 3D-rendered look.
```

### B2. A clean, unbranded commercial RO unit on a plain background

- **Page:** Commercial RO product page, products page, homepage product card; also shown on the Industrial & Commercial RO service page
- **Section:** Opening photo and product card
- **Issue now:** `commercial-ro-skid.webp` carries another maker's name ("WaTech") and the same picture is used for a product and for a service.
- **Size and ratio:** 1536 x 1024, 3:2
- **File name:** `commercial-ro-plant-steel-frame.webp`
- **Alt text:** Commercial RO plant with two blue pressure vessels, filters and pump on a steel frame
- **Priority:** High

```text
A commercial reverse osmosis unit photographed as a product. Upright stainless steel frame, two blue fibreglass pressure vessels with black control valves, two blue cartridge filter housings, a vertical stainless steel pump, white membrane housings at the back, a flow meter and two round pressure gauges on a small steel panel, neat white pipework. The unit stands alone on a seamless very pale blue studio background with a soft shadow under its feet. Straight front view, slightly from the left, the whole unit visible with 10 percent empty space around it. Photorealistic professional commercial photography, full-frame camera, 35mm lens, f/5.6, natural light, true colours, sharp equipment with correct pipe joints and believable gauges. No text, labels, logos, brand names, certificates, watermarks or readable signs. No lens flare, no glowing water effects, no artificial or 3D-rendered look.
```

### B3. Hands of a technician checking an RO plant

- **Page:** Industrial & Commercial RO service page, services page
- **Section:** Opening photo and service card
- **Issue now:** Shows the same product picture as the Commercial RO page. A service page should show work being done.
- **Size and ratio:** 1536 x 1024, 3:2
- **File name:** `ro-plant-maintenance-service.webp`
- **Alt text:** Technician's hands adjusting a valve beside a pressure gauge on an RO plant
- **Priority:** High

```text
Close view of a technician's hands in clean work gloves adjusting a valve beside a round pressure gauge on a commercial reverse osmosis plant, during a maintenance visit in an Indian building. White membrane housings and blue filter housings slightly out of focus behind. Plain navy work shirt sleeve without any badge. The face is not visible. An open tool bag at the lower edge. Daylight from the side, calm and tidy plant room. The hands and gauge in the centre with space around them so the picture can be cropped square. Photorealistic professional commercial photography, full-frame camera, 35mm lens, f/5.6, natural light, true colours, sharp equipment with correct pipe joints and believable gauges. No text, labels, logos, brand names, certificates, watermarks or readable signs. No lens flare, no glowing water effects, no artificial or 3D-rendered look.
```

### B4. A filter change on a home purifier

- **Page:** RO Water Purifier service page, services page, homepage service card
- **Section:** Opening photo and service card
- **Issue now:** `ro-water-purifier.webp` is 420 x 420 pixels, shows a unit with printed marks, and says nothing about service.
- **Size and ratio:** 1536 x 1024, 3:2
- **File name:** `ro-water-purifier-filter-replacement.webp`
- **Alt text:** Hands changing a cartridge filter in an open home RO water purifier
- **Priority:** High

```text
Close view of two hands replacing a white cartridge filter in an open wall-mounted home water purifier in a modern Indian kitchen. The plain white purifier has its front cover removed and shows small filter housings, tubes and a pump. Granite counter, steel utensils and a glass of clear water softly out of focus. The face is not visible, plain navy sleeve without a badge. Morning light from a window at the left. The purifier in the centre with space around it for a square crop. Photorealistic professional commercial photography, full-frame camera, 35mm lens, f/5.6, natural light, true colours, sharp equipment with correct pipe joints and believable gauges. No text, labels, logos, brand names, certificates, watermarks or readable signs. No lens flare, no glowing water effects, no artificial or 3D-rendered look.
```

### B5. A hardness test beside a softener

- **Page:** Water Softener service page, services page, homepage service card
- **Section:** Opening photo and service card
- **Issue now:** `water-softener.webp` appears for the product and for the service, so the homepage shows the same picture twice.
- **Size and ratio:** 1536 x 1024, 3:2
- **File name:** `water-hardness-test-softener-service.webp`
- **Alt text:** Water hardness test in a small glass vial beside a blue softener vessel
- **Priority:** High

```text
Close view of a water hardness test beside a water softener. One hand holds a small clear glass vial with light blue water, the other adds a drop from a small plain dropper bottle. A blue fibreglass softener vessel with a black control valve and white pipework stands softly out of focus behind, in a utility area of an Indian residential building. The face is not visible. Soft daylight, clean surfaces. The vial in the centre with space around it for a square crop. Photorealistic professional commercial photography, full-frame camera, 35mm lens, f/5.6, natural light, true colours, sharp equipment with correct pipe joints and believable gauges. No text, labels, logos, brand names, certificates, watermarks or readable signs. No lens flare, no glowing water effects, no artificial or 3D-rendered look.
```

### B6. A booster pump on the terrace of an Indian building

- **Page:** Pressure Pump service page, services page, homepage service card
- **Section:** Opening photo and service card
- **Issue now:** `pressure-pump.webp` is 500 x 500 pixels and shows the pump without its surroundings.
- **Size and ratio:** 1536 x 1024, 3:2
- **File name:** `pressure-booster-pump-terrace-installation.webp`
- **Alt text:** Pressure booster pump with a blue tank beside a white water tank on a terrace
- **Priority:** Medium

```text
A pressure booster pump installed on the terrace of an Indian apartment building. A horizontal multistage stainless steel pump with a black motor and a small blue pressure tank on a low concrete base, connected with neat white pipes and brass valves to a large plain white water storage tank. Clean terrace floor, low parapet wall, soft morning sky. View from knee height, the pump in the centre with space around it for a square crop. Photorealistic professional commercial photography, full-frame camera, 35mm lens, f/5.6, natural light, true colours, sharp equipment with correct pipe joints and believable gauges. No text, labels, logos, brand names, certificates, watermarks or readable signs. No lens flare, no glowing water effects, no artificial or 3D-rendered look.
```

### B7. Under-counter purifier with its own tap in a kitchen

- **Page:** Residential RO product page, homepage service card
- **Section:** Second photo in the gallery
- **Issue now:** The first photo is a real job but dark, and shows only two units on a grey wall. A customer cannot see how it fits in a kitchen.
- **Size and ratio:** 1536 x 1024, 3:2
- **File name:** `under-counter-home-ro-purifier-kitchen.webp`
- **Alt text:** Drinking water tap at a kitchen sink with a compact RO purifier in the cabinet below
- **Priority:** Medium

```text
A modern Indian kitchen with a light granite counter and a steel sink. A slim separate drinking water tap fills a clear glass. The cabinet door below is open and shows a compact plain white under-counter water purifier beside a small round white storage tank with neat thin tubes. Fresh vegetables on the counter, daylight from a window. No people. Straight view from counter height, tap and cabinet both visible. Photorealistic professional commercial photography, full-frame camera, 35mm lens, f/5.6, natural light, true colours, sharp equipment with correct pipe joints and believable gauges. No text, labels, logos, brand names, certificates, watermarks or readable signs. No lens flare, no glowing water effects, no artificial or 3D-rendered look.
```

### B8. Purified water in use in a commercial kitchen

- **Page:** Homepage
- **Section:** Industries we serve: Hotels and restaurants
- **Issue now:** The photo shows a water cooler on a dark wall (480 pixels wide), not a kitchen.
- **Size and ratio:** 1024 x 1280, 4:5
- **File name:** `ro-water-hotel-kitchen.webp`
- **Alt text:** Steel pot being filled at a hotel kitchen counter below a water filter unit
- **Priority:** Medium

```text
The kitchen of an Indian hotel during preparation. A steel counter with a large steel pot being filled with clear water from a plain steel tap, a wall-mounted commercial water filter unit with three blue housings above the counter, stainless steel shelves with utensils. A cook in a plain white jacket seen from behind and out of focus. Warm ceiling light mixed with daylight. Upright picture with the pot and filter unit in the centre. Photorealistic professional commercial photography, full-frame camera, 35mm lens, f/5.6, natural light, true colours, sharp equipment with correct pipe joints and believable gauges. No text, labels, logos, brand names, certificates, watermarks or readable signs. No lens flare, no glowing water effects, no artificial or 3D-rendered look.
```

### B9. A drinking water point in a hospital corridor

- **Page:** Homepage
- **Section:** Industries we serve: Hospitals and healthcare
- **Issue now:** The photo is a close view of an RO unit, 480 pixels wide, with no link to healthcare.
- **Size and ratio:** 1024 x 1280, 4:5
- **File name:** `ro-drinking-water-hospital-corridor.webp`
- **Alt text:** Drinking water cooler with a wall-mounted RO unit in a clean hospital corridor
- **Priority:** Medium

```text
A clean corridor of a small Indian hospital in daylight. A stainless steel drinking water cooler with two taps stands against a pale wall, with a compact wall-mounted purifier with blue filter housings above it and paper cups on a small shelf. Light grey floor, a row of empty chairs further back, soft window light. No patients, no staff, no signs. Upright picture, the cooler in the centre. Photorealistic professional commercial photography, full-frame camera, 35mm lens, f/5.6, natural light, true colours, sharp equipment with correct pipe joints and believable gauges. No text, labels, logos, brand names, certificates, watermarks or readable signs. No lens flare, no glowing water effects, no artificial or 3D-rendered look.
```

### B10. A process area supplied with treated water

- **Page:** Homepage
- **Section:** Industries we serve: Industry and manufacturing
- **Issue now:** Shows two softener vessels outside a building. The same installation is also in the hero and in Completed projects.
- **Size and ratio:** 1024 x 1280, 4:5
- **File name:** `ro-plant-food-factory-utility-area.webp`
- **Alt text:** Steel pipework leading to an RO plant and storage tanks in a factory
- **Priority:** Medium

```text
The utility area of an Indian food processing factory. In front, stainless steel pipes with valves and a round pressure gauge; behind, a reverse osmosis skid with white membrane housings and two large white storage tanks. Clean green epoxy floor with yellow walkway lines, high roof with daylight panels. No people. Upright picture with depth, the pipes leading to the skid in the centre. Photorealistic professional commercial photography, full-frame camera, 35mm lens, f/5.6, natural light, true colours, sharp equipment with correct pipe joints and believable gauges. No text, labels, logos, brand names, certificates, watermarks or readable signs. No lens flare, no glowing water effects, no artificial or 3D-rendered look.
```

### B11. Refill point at a school

- **Page:** Homepage
- **Section:** Industries we serve: Schools and colleges
- **Issue now:** The present photo is a real job and shows a cooler well. A school setting would explain the use faster.
- **Size and ratio:** 1024 x 1280, 4:5
- **File name:** `school-drinking-water-ro-cooler.webp`
- **Alt text:** Steel bottle being filled at a school drinking water cooler
- **Priority:** Low

```text
A drinking water area in the courtyard corridor of an Indian school. A long stainless steel water cooler with four taps, a plain steel bottle being filled at one tap, a compact RO unit with blue filter housings on the wall above. Tiled wall in pale colours, trees and daylight beyond the corridor. No children and no faces. Upright picture, the taps in the centre. Photorealistic professional commercial photography, full-frame camera, 35mm lens, f/5.6, natural light, true colours, sharp equipment with correct pipe joints and believable gauges. No text, labels, logos, brand names, certificates, watermarks or readable signs. No lens flare, no glowing water effects, no artificial or 3D-rendered look.
```

### B12. A water test kit on a table

- **Page:** FAQs page, and shared links to it
- **Section:** Page header
- **Issue now:** The page has no picture of its own; shared links show the general company picture.
- **Size and ratio:** 1200 x 630, 1.91:1
- **File name:** `water-testing-tds-hardness.jpg`
- **Alt text:** Glass of water beside a digital tester and small test vials
- **Priority:** Low

```text
A tidy desk seen from slightly above with a glass of clear water, a small digital water tester with a blank screen, three small glass vials with pale blue water and a plain notebook with a pen. Pale wooden surface, soft window light from the left, calm blue and white tones. Empty space on the left third. Photorealistic professional commercial photography, full-frame camera, 35mm lens, f/5.6, natural light, true colours, sharp equipment with correct pipe joints and believable gauges. No text, labels, logos, brand names, certificates, watermarks or readable signs. No lens flare, no glowing water effects, no artificial or 3D-rendered look.
```

### B13. A water softener plant with its salt tank

- **Page:** Water Softener product page, products page, homepage product card
- **Section:** Opening photo and product card
- **Issue now:** `water-softener.webp` is a supplier picture of 1024 x 683 pixels and is also used for the service.
- **Size and ratio:** 1536 x 1024, 3:2
- **File name:** `water-softener-plant-blue-vessels.webp`
- **Alt text:** Water softener plant with two blue vessels, control valves and a white salt tank
- **Priority:** Medium

```text
A water softener plant in a clean utility area of an Indian residential complex. Two tall blue fibreglass pressure vessels, each with a black automatic control valve on top, stand side by side next to a round white salt tank with a lid. Neat white pipes with valves and one round pressure gauge join them. Plain light wall, clean concrete floor, daylight from the left. Straight front view from chest height, the whole plant in the centre with space on all sides so the picture can be cropped square. Photorealistic professional commercial photography, full-frame camera, 35mm lens, f/5.6, natural light, true colours, sharp equipment with correct pipe joints and believable gauges. No text, labels, logos, brand names, certificates, watermarks or readable signs. No lens flare, no glowing water effects, no artificial or 3D-rendered look.
```

### B14. A drinking water point in an office pantry

- **Page:** Homepage
- **Section:** Industries we serve: Offices and shops
- **Issue now:** The photo shows a water cooler on a dark wall and is only 480 pixels wide.
- **Size and ratio:** 1024 x 1280, 4:5
- **File name:** `office-pantry-ro-water-purifier.webp`
- **Alt text:** Water purifier filling a glass in an office pantry
- **Priority:** Medium

```text
The pantry of a modern Indian office in daylight. A compact plain white water purifier is mounted on a pale wall above a light counter, and a clear glass is being filled from its tap. Clean glasses on a tray and a small green plant on the counter, desks and a window softly out of focus behind. No people. Upright picture, the purifier and the glass in the centre. Photorealistic professional commercial photography, full-frame camera, 35mm lens, f/5.6, natural light, true colours, sharp equipment with correct pipe joints and believable gauges. No text, labels, logos, brand names, certificates, watermarks or readable signs. No lens flare, no glowing water effects, no artificial or 3D-rendered look.
```

### B15. Purified water on the table of an Indian home

- **Page:** Homepage
- **Section:** Industries we serve: Homes and apartments
- **Issue now:** The photo shows an open cabinet in a dark kitchen and is only 480 pixels wide.
- **Size and ratio:** 1024 x 1280, 4:5
- **File name:** `home-drinking-water-ro-purifier.webp`
- **Alt text:** Jug and glasses of clear water on a table with a water purifier in the kitchen behind
- **Priority:** Medium

```text
The dining corner of a bright Indian apartment. A clear glass jug and two glasses of clear water stand on a wooden table, with a bowl of fruit. Behind, softly out of focus, a kitchen with a compact plain white water purifier on the wall. Morning light through a window with light curtains. No people. Upright picture, the jug and glasses in the centre. Photorealistic professional commercial photography, full-frame camera, 35mm lens, f/5.6, natural light, true colours, sharp equipment with correct pipe joints and believable gauges. No text, labels, logos, brand names, certificates, watermarks or readable signs. No lens flare, no glowing water effects, no artificial or 3D-rendered look.
```

## Order of work

1. A1 to A3, with a phone, in one or two days of normal visits.
2. B1 to B5, because these pictures are small, repeated or carry another maker's name.
3. B6 to B10 and B13 to B15.
4. A4, A5, B11 and B12 when there is time.
