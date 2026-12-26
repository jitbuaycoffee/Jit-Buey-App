# Brewing logic

How the app turns a recipe and a taste into advice. All of this lives in `app/index.html`; function names are given so you can find them.

## Workflow (why there are two steps)

The owner brews first and tastes later, so **Log a cup** saves the recipe as a brew with `tasted: false` ("Save brew, taste later"). It waits in "Waiting to taste" until the taste is logged ("Save taste"). Advice only appears once a cup is being tasted.

## Pour plan: `plan(dose, water)`

From James Hoffmann's V60 method in *How to Make the Best Coffee at Home* (pp. 102–105, the owner's copy), which uses two main pours:

| Phase | Time | Scale reads (cumulative) |
|---|---|---|
| Bloom | 0:00–0:45 | 2× dose to about 2.6× dose (rounded to 5 g) |
| Pour one | 0:45–1:15 | 60% of total water |
| Pour two | 1:15–1:45 | 100% of total water |
| Stir, swirl, drain | 1:45 on | Stir once each way; swirl at about two-thirds drained; finish roughly 3:00–4:30 |

- Water = dose × ratio. Default ratio 1:16.7 (60 g per litre, the book's ratio). The ratio is editable, and typing water updates the ratio.
- At 15, 20 and 30 g this matches the book's table (20 g gives 333 g; the book rounds to 330 g).
- **Pour-speed target** = (pour one water − bloom) ÷ 30 s, e.g. about 7.3 g/s for 30 g. Used by the flow-rate advice.
- The timer (`targetAt`) shows the scale weight to aim for at each second.

## Ratio words (brand)

1:15 or stronger = **kāu 厚** (strong, kopitiam-style); 1:17 or lighter = **po̍h 薄** (lighter, clearer). From the brand bible's Hokkien devices.

## Grind scale

Fellow Ode Gen 2 with upgraded burrs, dial 1 (fine) to 11 (coarse). The dial has three clicks per number; the app adds half-clicks, so values move in **sixths** (9, 9⅙, 9⅓, 9½, 9⅔, 9⅚, 10). The Ode is a stepped grinder, so a half-click setting can slip onto a click; the advice reminds the user to check the dial.

- The owner's **reference** is 9⅓ (El Diviso from CMCR, a good cup). New beans start there.
- Fellow's lid guide (stock burrs) puts pour-over at 4–8, and a 15 g cup about 2 numbers finer than 30 g. The owner's burrs and 25–35 g doses explain the higher reference. When the dose is 20 g or less, the app suggests starting about 2 numbers finer than the reference.

## Grind check: `grindCheck(brew)`

The owner's rule:
- **Too fine** = thick mouthfeel, bitter flavours → go coarser
- **Too coarse** = thin mouthfeel, flat or sour flavours → go finer

Score: thick +1, thin −1, bitter (compass x > 0.2 or tag) +1, astringent +0.5, sour (x < −0.2 or tag) −1, flat or hollow −0.5. Clamped to ±2.

| Score | Verdict | Suggested move |
|---|---|---|
| ≥ 1.5 | Likely too fine | coarser |
| 0.5 to 1.5 | Maybe a touch fine | coarser, small |
| −0.5 to 0.5 | Grind looks right | none |
| −1.5 to −0.5 | Maybe a touch coarse | finer, small |
| ≤ −1.5 | Likely too coarse | finer |

**Mixed signals** (thick but sour or flat; thin but bitter) give "Probably not the grind" and suggest even pouring and the ratio instead.

Step size: half-clicks = round(max(|x| × 3, |score|) × 2 − 1), between 1 and 6 (½ to 3 clicks). A slight lean gives ½ click; a clear miss gives 1–1½ clicks.

## Advice: `advise(brew)`

Ordered; the first suggestion that changes a number becomes **"Your next cup"**. One change at a time.

1. Grind (from the grind check), or "pour more evenly" for mixed or sour-and-bitter cups. Adds a brew-time note if outside 3:00–4:30.
2. Temperature by roast level (my estimates, Hoffmann goes as hot as possible for light roasts):

   | Roast | Range °C |
   |---|---|
   | Light | 93–98 |
   | Medium-light | 91–96 |
   | Medium | 88–93 |
   | Medium-dark | 86–91 |
   | Dark | 84–89 |

   Sour or too coarse: +2 °C up to the top. Bitter or too fine: −2 °C down to the bottom.
3. Flow rate: sour and more than 1 g/s under the target → pour faster; bitter and more than 1.5 g/s over → pour gentler.
4. Bloom under 35 s with a sour cup → 45 s.
5. Strength (compass y or Watery/Heavy tags): change the dose for the same water by 0.8–1.6 ratio points, within 1:14–1:18.
6. Astringent, muddy, flat-and-old, resting-too-short and odd-ratio notes.
7. Nothing stands out: "Keep this recipe" (rated 4+) or "Describe the cup".

"Ask Claude for a deeper read" sends the bean, the cup and the last 6 cups of that bean to Claude with these rules, and asks for 3 short suggestions.

## Freshness: `fresh(bean)`

Windows in days after roasting, by roast level (estimates from published roaster guidance):

| Roast | Ready from | Peak | Best by |
|---|---|---|---|
| Light | 10 | 21–42 | 56 |
| Medium-light | 7 | 14–35 | 49 |
| Medium | 5 | 10–28 | 42 |
| Medium-dark | 4 | 7–21 | 35 |
| Dark | 3 | 5–18 | 28 |

Phases: Resting → Opening up → At its peak → Fading → Past its best. A bag counts as **opened** from its first cup; after about two weeks open it's pushed up the "Brew next" order. Order: past or fading first, then bags open 10+ days, then peak bags whose window closes soonest, then opening, then resting. The panel also works out the cups per day needed to finish every bag in its window, and suggests freezing sealed bags above 2 a day.

Sources: Eight Ounce Coffee (1–2 weeks' rest for filter), COG Coffee (lighter roasts best 3–5 weeks after roasting), Sample Coffee (single origin 15–49 days), Counter Culture (use within two weeks of opening). James Hoffmann's video "A Beginner's Guide to Resting Coffee" is the further reading; its transcript wasn't available when this was built, so these numbers aren't his.

## Distances (Origins and carousel)

Straight-line (haversine) distance from each bean's growing region, or its country's centre, to Singapore (1.3521° N, 103.8198° E), added up per bean. Not shipping routes, so the slides should say "about".
