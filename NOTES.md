# Mossbank Terraces — design notes (internal deliberation, 2026-12-02)

Bounty: best-gardening-game-20261201-2200 (deadline 2026-12-03 07:00 JST). The judge sees one contact sheet
(cover fitted in 768x480, the rest small) plus a short outline of file and function names.

## Deliberation
Three sub-agents, each with a narrow brief, proposed independently: (A) game concept, (B) cover-frame layout,
(C) screenshot staging. The lead merged them below. Where they disagreed, the lead decided:
- Layout: B's 2x2 beds (5x3 tiles of 72 px, 60 tiles, all occupied) replace A's 12 small beds. Tiles need to stay
  readable at 0.6x, and the two rows become A's "terraces": a mossy stone retaining wall runs between them.
- Season length: 4 seasons x 12 days (A had 10, B had 30). The calendar strip can then show the whole season as 12
  cells, with no empty cells. Past days show the weather they had; today is ringed; the next 3 days show the
  forecast; later days show icons of the crops ripening that day.
- Cover day: Summer 6, "Mid-Summer". Summer crops (tomato, sunflower) and slow crops (pumpkin) are present at every
  stage.
- Shot order: B and C both wanted the same beds shown again later so growth is visible between shots. C's dusk
  summary card sits over the right panel only, so it never covers the beds.

## Concept
**MOSSBANK TERRACES**: a hillside allotment on a foggy volcanic slope. Water comes from a rain-fed cistern, not a
well, so the weather matters. Original names, palette and art; nothing borrowed from commercial farm games.

Submission title (spec sheet):
"MOSSBANK TERRACES: a hillside allotment almanac — 7 crops on 5 growth stages, 4 seasons x 12 days, rain-fed
cistern, soil moisture and fertility that carry overnight, regrowing vs one-shot crops, a daily market"

### Crops (5 drawn stages: sown mound, sprout, leafy, budding/flowering, ripe; plus a wilted and a dead look)
| Crop | Days | Harvest | Thirst | Season | Seed | Sell | Feed |
|---|---|---|---|---|---|---|---|
| Radish | 3 | single | 1 | Spring/Autumn | 4 | 11 | 1 |
| Pea | 5 | regrows every 2 days | 1 | Spring | 8 | 6 | gives +1 |
| Tomato | 7 | regrows every 3 days | 2 | Summer | 14 | 13 | 1 |
| Sunflower | 8 | single | 1 | Summer | 8 | 38 | 1 |
| Pumpkin | 11 | single | 2 | Summer/Autumn | 20 | 95 | 2 |
| Leek | 6 | single | 1 | Autumn/Winter | 6 | 21 | 1 |
| Kale | 5 | regrows every 2 days | 1 | Winter/Spring | 7 | 8 | 1 |

### Systems (all simulated in code; the screenshots play the real rules forward)
- **Moisture, 0–3 per tile.** One pour adds 1. Overnight a crop grows only if moisture is at least its thirst; it
  then drinks its thirst. Heat adds 1 of evaporation, cloud cuts evaporation, rain adds 2. Two dry nights wilt a
  crop; a third kills it.
- **Fertility, 0–5 per tile.** A harvest costs the crop's feed; peas give 1 back. Compost adds 2. At 4 or more a
  harvest yields 1 extra; at 1 or less growth runs at half speed.
- **Seasons.** A crop planted out of season grows at half speed. Frost in winter kills anything that is not leek
  or kale. Pumpkin straddles summer and autumn, so whether to plant it now is a real choice.
- **Weather.** Seeded and deterministic, with a 3-day forecast: sun, cloud, rain, heat (summer), frost (winter).
  Rain refills the cistern.
- **Market.** Each sale pushes that crop's price down; prices recover overnight. Out-of-season produce sells at
  x1.3. Seeds are bought from the seed packets in the panel.
- **Day.** Stamina is 24 actions; the can holds 10 pours; the cistern holds 60. End Day runs the night, shows the
  dusk tally card, then fades to dawn.

### Controls
- Mouse: click a tile to use the current tool.
- Keys 1–5 choose a tool: can, seed bag, sickle, compost, trowel.
- Q/E cycle seeds. Arrows/WASD move the tile cursor; Space uses the tool.
- R refills the can from the cistern. B buys 5 of the selected seed. Clicking a harvest crate sells it.
- Enter ends the day.

## Cover frame (1280x720; text 18 px or more so it survives 0.6x)
- **Top strip (y 0–64):** "Summer 6 · Mid-Summer · Year 1", the 12-cell season calendar, "6 days left" and four
  season tabs.
- **Beds (x 24–904, y 72–632):** 2x2 raised beds of 5x3 tiles at 72 px, upper and lower terrace split by a mossy
  wall. Each bed has a plate: "Bed 2 · Tomato · Soil 4/5". Soil comes in three shades (wet, damp, dry and cracked),
  and each tile carries a 3-drop moisture meter.
- **Watering can:** drawn as the cursor over bed 2, mid-pour, with droplets and a splash. Half of bed 2 is
  watered, so the wet/dry boundary shows.
- **Tool bar (y 640–712):** 5 tool slots with the can selected; "Can 7/10" with a gauge; "Cistern 41/60";
  "Stamina 15/24"; an "End Day" button.
- **Right panel (x 920–1264):**
  - SEEDS: packets with counts and prices.
  - HARVEST: crates with counts and today's price.
  - "Ripening": next-ripe dates per crop.
  - Coin purse.
  - A moisture legend.
- **Never shown:** empty tiles, modals over the beds, debug text, placeholder text.

## Screenshots (?shot=NAME, real simulation forward from seed, autopilot uses only real actions)
1. `1-cover.jpg`: Summer 6, mid-morning, can pouring over bed 2. Every stage is present.
2. `2-growth.jpg`: the same beds on Summer 9. Columns have advanced; a ripe column has been harvested, with a
   "+4 Tomato" pop.
3. `3-dusk.jpg`: the end of Summer 9. A dusk tint, and the night tally card over the right panel (grew, wilted,
   sold, coins, tomorrow's weather).
4. `4-autumn.jpg`: Autumn 5. Ripe pumpkins, leeks, the calendar in Autumn, full harvest crates and a rain day
   with every bed wet.

### As built (restart session, 2026-12-02)
Concept, crops, systems and layout kept. Changes made after simulating the autopilot with the real rules:
- Water economy: with +1 per pour and no inflow but rain, the cistern ran dry by Summer 4 and the garden died
  before the cover day. Now a pour adds 2 moisture, the cistern holds 80 (rain +30), and a moss spring trickles
  +8 into it every night (`SPRING_TRICKLE`). Late-summer heat still wilts rows, so the tension stays.
- Shot days moved to where the real simulation shows the most: at dawn on Summer 6 nothing is ripe.
  `1-cover.jpg` is Summer 9 (all five stages, with a sunflower row cut and resown as leeks, the can pouring over
  bed 2), `2-growth.jpg` is Summer 12 (tomatoes ripe and cut, pumpkins ripe, kale wilting in the heat),
  `3-dusk.jpg` is that night's tally ("Autumn begins tomorrow"), and `4-autumn.jpg` is Autumn 11 (tomatoes, pumpkins,
  leeks, kale and peas ripe together, all seven crates stocked).
- The bed 1 plan now turns to leeks and radish after the sunflowers instead of replanting sunflowers off season.
- Screenshots are taken with `tools/capture.py` (Playwright, canvas at 1280x720, JPEG at the best quality under
  256 KiB). `tools/playtest.py` plays the live game with real clicks and keys. `tools/simcheck.mjs` prints the
  garden at each dawn.

Pitfalls to avoid: HUD numbers that contradict each other across shots, the same sprite used for two stages, text
too small to read, a can with no anchor.
