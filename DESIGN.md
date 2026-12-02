# Willowmere Garden v2 — DESIGN

## The game in one line
A 28-day gardening year where the soil itself is the opponent, the ally and
the score: every bed remembers what grew in it, water is a daily budget
fought over by three uses, and each season attacks on a schedule the
calendar shows in advance.

## Signature mechanism — SOIL MEMORY + THE SEASON LEDGER

**Soil Memory.** Every bed carries three numbers that persist between days:
Nutrients (N, 0–100), Moisture (W, 0–100) and Tilth (T, 0–100).
- Planting costs N by family: Leaf 10, Root 15, Fruit 25, Legume **gives** 10.
- Harvest yield = base × (0.5 + N/100) × rotation. Rotation is the core
  choice: planting a **different** family from the bed's last crop pays
  ×1.25; planting the **same** family again pays ×0.5 and risks blight.
  The bed's "last family" is printed on the bed itself.
- Legumes rebuild the soil (+10 N on plant, +5 on harvest). Roots break
  the soil (+10 Tilth, which speeds growth). Fruit eats the most and pays
  the most. Fallow a bed one day: +5 N.
- Compost: 3 harvested units → +30 N to any bed. Overwatering
  (moisture ≥ 90, water again): −10 N leached away.

**The Season Ledger.** Water comes from one well with a daily budget that
the season sets (Spring 14, Summer 7, Autumn 10, Winter 8), and every unit
of water has three competing uses: water a bed (+40 moisture), brew
compost tea (+15 N to a bed), or make preserves (3 crop units → 1 jar,
sells 3×). The calendar names each season's Festival Crop family —
Spring Leaf, Summer Fruit, Autumn Root, Winter Legume — harvested in its
season it pays double coins and counts toward the Festival goals.

**Seasons attack on a schedule, telegraphed on the calendar:**
- Spring, day 3: aphids land on one bed and spread to one adjacent bed
  per day. Infested beds stop growing and yield ×0.5. Ladybug (15 coins)
  clears a bed. The HUD warns "APHIDS ON BED 6 — SPREADS TOMORROW".
- Summer: drought. Well budget halves (7). Heat: a watered crop grows an
  extra stage. Shown on the calendar three days ahead.
- Autumn, day 17: the frost front starts at row 0 and advances one row
  per day. Unprotected crops in a frosted row die. Straw mulch (5 coins
  or 2 harvested units) shields one bed for the season. The garden shows
  the blue front line and "FROST REACHES ROW 2 IN 2 DAYS".
- Winter, days 22–28: cold. Only hardy crops grow (Kale, Turnip, Lentil,
  Cabbage); the rest stall. Jars sell double — the preserves economy
  becomes the play.

**Festival goals (3 per game, +500 each):** harvest 10 Festival-family
crops, keep average soil N ≥ 60 at day 28, brew 5 jars. Final score on
day 28 = coins + jars × 12 + average-N × 5 + goals × 500, shown as a
breakdown on the Festival screen.

## Crops (12, 4 families × 3)
- Leaf: Lettuce (2d, seed 2, yield 2, sell 4), Cabbage (4d, 4, 3, 4),
  Kale (5d, 5, 3, 4, hardy).
- Root: Carrot (3d, 3, 3, 5), Turnip (3d, 3, 3, 5, hardy),
  Beet (4d, 4, 3, 5, +Tilth).
- Fruit: Tomato (5d, 6, 3, 8, thirsty), Pumpkin (6d, 8, 5, 8),
  Pepper (4d, 5, 3, 8).
- Legume: Pea (3d, 3, 3, 3, +N), Bean (4d, 4, 3, 3, +N),
  Lentil (3d, 3, 3, 3, +N, hardy).

## What the judge sees (criteria 1–5)
1. Complete: cover shot shows beds at sprout/growing/mature stages, the
   watering can in hand, seed + harvest inventory, and the 28-day season
   calendar — all four required elements on screen at once.
2. Depth: soil N/W/T per bed, well budget, rotation bonuses, festival
   family ×2, three-way water choice, compost vs sell vs preserve.
3. Feel: click to plant/water/harvest answers at once (floating +numbers),
   End Day is one key, growth is visible stage by stage.
4. Look: own palette (deep soil brown, sage green, cream), every crop
   recognisable at every stage (distinct silhouette + colour), beds are
   the hero, tidy HUD.
5. Structure: one job per file, system names (soil/nutrients.js,
   seasons/frost.js, market/festival.js …), no utils.js / game.js.

## Screens
- menu → play (garden) → almanac (Soil Report + Seed Codex, full-screen
  system UI) → market (sell / preserves / compost / shop) → festival
  (end-of-year score breakdown, R to restart).
- Controls: mouse; 1–6 tools, Space End Day, A almanac, M market, Esc close.
