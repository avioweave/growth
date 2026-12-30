# AvioWeave Growth

<img src="icon.svg" width="72" height="72" alt="icon" align="right">

Shared growth/maturity engine for three.js. Part of the [AvioWeave](https://github.com/avioweave) family.

## Lewis's own instruction (verbatim, the seed for this repo)

> "if needed, separate growth engine into its own repository, and then also
> let trees have saplings/growth as well. people, pets, menagerie, wildlife,
> apiaries, wineries, may find it useful as well for babies, children, teens,
> young adult, mature adults, midlife, senior, etc."

## Scope

**Seasonal phenology** (extracted from `avioweave/plants`, which built the
original growth-stage engine for its wild-scattered species): day-of-year
plant growth stages, climate-zone shifts, bloom/leaf timing driven by a
planting/emergence date plus elevation and USDA zone — real logic already
proven in `plants` and `garden`, moved here so `trees` (and anything else
with a growth season) can use the same math instead of a divergent copy.

**Age/maturity lifecycle** (new, generalized): a configurable stage system —
baby/child/teen/young-adult/mature/midlife/senior-style age bands — for any
organism that ages over a lifespan rather than a season. Meant for
`avioweave/people`, `pets`, `menagerie`, `wildlife`, `apiaries`, and
`wineries` to adopt when useful, each with its own real stage thresholds
(a bee's instar/caste stages are nothing like a human's, a dog's aren't
either) rather than one universal timeline forced onto every species.

## API

Plain ES modules, no `three.js` dependency anywhere in this package (every export is pure data/math; a host
wires the numbers into whatever it renders with). `npm install` then `import { ... } from '@avioweave/growth'`.

**Seasonal phenology** (`src/phenology.js` + `src/climate.js`, extracted byte-for-byte from `@avioweave/plants`):
- `plantState(sp, doy, elevM, u, table, climate)` — a species' day-of-year state (grow/leaf/flower/seed/etc).
- `phaseName(state)`, `resolveDay(x)`, `dayOfYear(date)`, `parseDate(s)`, `SEASONS`, `hexRgb`, `lerp3`, `resolveSnow`.
- `climateShift(climate)`, `zoneValue`, `zoneName`, `zoneMinTempF`, `zoneFromLatitude`, `inZone`, `REFERENCE`.

**Age-based lifecycle** (`src/lifecycle.js`, new): a configurable stage system for an organism that matures over
a lifespan of years rather than a season.
- `stageAt(config, ageYears)` → `{ stage, index, ageYears, stageStartYears, nextStage, nextStageYears, maturity }`.
  `config` is an ordered `[{ name, minAgeYears }, ...]` starting at `minAgeYears: 0`. `maturity` is 0..1: 0 right
  at the stage's own start, 1 right at the next stage's start (or always 1 once in the last, open-ended stage) —
  use it to blend a visual scale/proportion continuously instead of snapping at each boundary.
- `blend(resolved, from, to)` — lerp a value toward the next stage's using that `maturity`.
- `validateStages(config)` — throws with a specific reason on a malformed config (empty, non-ascending, doesn't
  start at 0, missing name/minAgeYears) rather than silently coercing it.
- `daysToYears(d)`, `hoursToYears(h)`, `yearsToDays(y)` — age is always one float in years; short-lived species
  (insects) use fractional years via these helpers rather than inventing a second unit.
- Two worked example configs, proving the shape isn't secretly hardcoded to one kind of organism:
  - `HUMAN_LIFE_STAGES` — 7 stages (baby/child/teen/young-adult/mature/midlife/senior), rough common
    developmental-age bands (not one single cited study; treat as reasonable defaults, override freely).
  - `HONEYBEE_WORKER_LIFECYCLE` — 4 stages (egg/larva/pupa/adult-worker), genuinely different in both COUNT and
    MEANING: total-metamorphosis insect forms across ~3 weeks, not human development across decades. Day counts
    (egg ~3d, larva ~9d, pupa ~21d to adult) are standard beekeeping-reference figures for a worker bee specifically
    (queens and drones develop on different schedules) — see any standard apiculture extension handout; marked as
    typical/estimate, real colonies vary by a day or two.

## Demo

[avioweave.github.io/growth](https://avioweave.github.io/growth/) — a day-of-year phenology slider, and both
example lifecycle configs with an age slider showing resolved stage + maturity blend.

## Status

Extraction + generalization done for `plants`/`growth` (plants' `src/phenology.js`/`src/climate.js` now re-export
from this package; its public API and tests are unchanged). `avioweave/trees` is the first real consumer beyond
`plants`/`garden`, adding sapling-to-mature growth driven by `lifecycle.js`. Adoption by
`people`/`pets`/`menagerie`/`wildlife`/`apiaries`/`wineries` is tracked separately (see `avioweave/avioweave`
issues) rather than done as one shallow pass across six repos at once — each has real existing content that
deserves its own considered integration.
