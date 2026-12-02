# Willowmere Garden — The Living Soil

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/chenweibo751-blip/gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/chenweibo751-blip/gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A 28-day gardening year where the soil itself is the opponent, the ally
and the score — painted by hand, not by pixels.

## The idea

Every bed remembers what grew in it. Soil carries three numbers between
days — Nutrients, Moisture, Tilth — and rotating crop families is the
core economic choice: a different family pays ×1.25, the same family
again pays ×0.5 and risks blight. Legumes rebuild the soil; fruit eats
it bare.

Water comes from one well with a daily budget the season sets, and every
unit has three competing uses: water a bed, brew compost tea (+15 N), or
make preserves (3 units → 1 jar, sells 3×). Each season attacks on a
schedule the calendar shows in advance: aphids spread bed to bed in
spring, drought halves the well in summer, a frost front advances one
row a day in autumn, and winter cold stalls all but hardy crops.

Three Festival goals (+500 each) and the final score on day 28 — coins +
jars × 12 + average soil N × 5 + goals × 500.

## The look

A hand-painted storybook garden: layered sky with sun and drifting
clouds, a distant tree line, the old willow hanging over the beds, and
the lake shimmering at the garden's edge. Soil is furrowed and speckled,
wet beds shine, frosted rows turn pale blue. Every crop is drawn in four
growth stages with its own silhouette — lettuce rosettes, tomato vines,
pumpkin gourds, pea tendrils — and the garden changes light through the
day: morning gold, noon blue, golden hour, dusk fireflies. Pollen drifts
in spring, leaves fall in autumn, snow settles in winter. The HUD is
parchment and wood with serif type; every number the game runs on is
visible on screen.

## How to play

Open `game/index.html` in a desktop browser. Click a bed, then a tool.
Keys: 1–6 tools, Space ends the day, A opens the Almanac (soil report +
seed codex), M opens the Market, P brews preserves, Esc goes back, R
restarts after the Festival.

## Layout

- `game/` — the playable game, plain static files, no network
- `game/src/crops/` — crop catalog
- `game/src/soil/` — nutrients (soil memory) and water (the well)
- `game/src/seasons/` — calendar, frost front, aphids
- `game/src/market/` — economy and the Harvest Festival
- `game/src/render/` — painted scene, plants, particles
- `game/src/ui/` — parchment HUD, almanac, market screens
- `tests/` — logic tests, Playwright smoke + screenshots, grader sim
- `main.ts` — the hand-in program (copies game/ + screenshots/ to
  /output and writes dossier.json)

[Bounty: Make the best gardening game](https://make.fun/bounty/best-gardening-game-20261201-2200)
