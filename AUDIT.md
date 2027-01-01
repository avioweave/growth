# AUDIT.md — cross-audit of avioweave/growth and avioweave/fields (2027-01-01)

This is the `growth`-side copy of the same cross-audit filed in `avioweave/fields`'
`AUDIT.md` (both repos were audited together per the same task). Full findings there; summary
relevant to this repo below.

## Bug found and fixed here
`https://avioweave.github.io/growth/` threw a live `Uncaught SyntaxError` on load —
`demo.js` imported `climateShift`/`zoneName` from `./src/phenology.js`, but both actually live
in `./src/climate.js`. The demo was completely broken (blank page, no working sliders) for
anyone visiting it. Fixed the import split and added `test/demo.test.mjs` (loads `demo.js` as a
real ES module against a minimal DOM stub, runs all three panels end to end, asserts real
computed output) so this class of bug fails `npm test` instead of shipping silently — the
existing test suite never executed `demo.js` at all before this. Verified the fix live: polled
GitHub Pages' build status to `built`, reloaded with browser cache disabled, confirmed zero
console errors and all three panels (phenology slider, human lifecycle, honeybee lifecycle)
compute and render correctly.

## Is growth an orphan? No.
Checked every repo Lewis named as a candidate consumer (`trees`, `plants`, `people`, `pets`,
`menagerie`, `wildlife`, `apiaries`, `wineries`) by reading actual `package.json` dependencies
and actual source, not just this README's own claims:
- **`plants`**: real dependency; `src/phenology.js`/`src/climate.js` are thin re-export shims
  pulling from `@avioweave/growth`, tests pass.
- **`trees`**: real dependency; `src/age.js` builds `growthState()`/`growthStateAt()` on
  growth's `stageAt`/`blend`, and it's genuinely wired into the live demo's age-mode slider
  (`docs/demo.js`'s `state.ageMode` branch), not just defined-and-unused.
- **`wildlife`**: real dependency; the bullfrog's tadpole-to-adult metamorphosis is built on
  growth's lifecycle module (confirmed via the repo's own `package.json` description and
  `src/lifecycle.js`).
- **`garden`**: transitive consumer via `plants`; has its own test confirming it reuses
  `SEASONS`/`resolveDay` from the growth-derived phenology engine.
- **`people`/`pets`/`menagerie`/`apiaries`/`wineries`**: genuinely not yet adopted (grepped
  each repo's `src/` for `lifecycle`/`minAgeYears`/`stageAt(`/`ageYears`/`maturity` — zero
  matches). They don't have a divergent duplicate implementation either — there's simply no
  age/lifecycle feature built in those five repos yet. This matches what this README's own
  "Status" section already said.

So growth is a real, working, multiply-consumed library today (3 of 6 named consumers have
real, demo-proven integration), not an orphan like `sounds`/`signs` — no forced/artificial
consumer was wired in here to manufacture a "fixed the orphan" narrative that wouldn't be true.

## Needs Lewis's decision
Adopting the age/lifecycle module in `people`/`pets`/`menagerie`/`apiaries`/`wineries` is real,
proven-working, available capability none of those five have picked up. Each needs its own
real per-species stage thresholds (a bee's instar/caste stages, a vine's plant-to-harvest
stages, a human's baby-to-senior stages are all genuinely different shapes) — recommend
queuing as a scoped feature task per repo rather than bulk-adding speculative stage configs
across five repos in one pass. `pets` (puppy/kitten-to-adult growth) looks like the most
visually obvious first candidate if Lewis wants to pick one.
