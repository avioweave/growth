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

## Status

Extraction + generalization in progress. `avioweave/trees` is the first
real consumer beyond `plants`/`garden`, adding sapling-to-mature growth.
Adoption by `people`/`pets`/`menagerie`/`wildlife`/`apiaries`/`wineries` is
tracked separately (see `avioweave/avioweave` issues) rather than done as
one shallow pass across six repos at once — each has real existing content
that deserves its own considered integration.
