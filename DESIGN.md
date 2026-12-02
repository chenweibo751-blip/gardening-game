# Willowmere Garden v3 — DESIGN (visual overhaul)

## What changed from v2
Mechanics are **unchanged** — the user liked the game, not the picture.
v2's picture was flat colour blocks and pixel-style squares: plants were
a few coloured dots, beds were plain rectangles, the sky was a solid
band. v3 repaints everything by hand in canvas, keeping every number
and every rule from v2.

## The look — hand-painted storybook
- **Layered background:** three-stop sky gradient per season, sun/moon
  with a soft halo, drifting cloud clusters, a two-layer distant tree
  line, a meadow band, the old willow hanging its strands over the top
  of the garden, and the lake shimmering at the garden's edge with
  horizontal glints and the willow's reflection.
- **Soil with texture:** beds are raised mounds with a vertical
  gradient, three curved furrow lines, seeded speckles and clods, a wet
  sheen when moisture is high, pale blue frost on frosted rows, straw
  strokes for mulch, and a red tint with aphid dots on infested beds.
- **Plants in four visible stages:** seed mound, sprout, growing,
  mature — each of the 12 crops has its own silhouette and fruit:
  lettuce rosettes, cabbage balls, curly kale, feathery carrot tops
  with orange shoulders, beet with red leaves, tomato vines with red
  orbs, ribbed pumpkins, upright peppers, pea and bean tendrils with
  hanging pods, fine lentil leaflets. Stems sway gently; ready plants
  carry a soft sparkle.
- **Light and weather:** the day cycles morning → noon → golden hour →
  dusk (dusk darkens the scene and lights the fireflies). Pollen drifts
  in spring and summer, leaves fall in autumn, snow settles in winter.
  A soft vignette closes every frame.
- **HUD with craft:** parchment panels with double borders, a wood
  top bar with grain, serif display type throughout, N/W/Tilth bars on
  every bed and in the bed panel, the 28-day calendar strip with season
  colours and threat marks, and a hand-drawn watering can that follows
  the cursor. No pixel style, no flat blocks, no emoji icons.

## Mechanics (unchanged from v2)
Soil Memory (N/W/Tilth per bed, persistent), rotation ×1.25 / ×0.5 +
blight risk, legumes give 10 N, overwatering leaches 10 N, Season
Ledger (well budget Spring 14 / Summer 7 / Autumn 10 / Winter 8, three
competing uses per unit), aphids from day 3, frost front from day 17,
winter stalls non-hardy crops, festival goals +500 each, final score =
coins + jars × 12 + avgN × 5 + goals × 500. Full detail in v2's
DESIGN.md; the numbers in the code are the same.

## Screens
menu (painted dusk cover) → play (garden) → almanac (soil report +
seed codex) → market (sell / preserves / shop / festival goals) →
festival (score breakdown, R to restart).
Controls: mouse; 1–6 tools, Space End Day, A almanac, M market, P brew
preserves, Esc close.
