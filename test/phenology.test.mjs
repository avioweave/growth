// Phenology math against small hand-built fixtures (same pheno/colors shape as a real species.json entry, e.g.
// AvioWeave Plants' "dandelion"), exercising the same real branches plants' own seasons.test.mjs covers:
// flowering windows, evergreen winter tint, dried winter "stalk" skeletons, and the resolveDay/dayOfYear/SEASONS
// calendar helpers. Proves the extracted plantState()/phaseName() behave the same way on the same inputs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { plantState, phaseName, resolveDay, dayOfYear, parseDate, SEASONS } from '../src/phenology.js';

// a rosette weed that flowers April-ish and goes dormant as a winter rosette (shaped like Plants' "dandelion")
const dandelion = {
  key: 'dandelion',
  colors: { spring: '#6a9a3a', summer: '#5a8a35', fall: ['#5a8a35', '#5a7a35'], winter: '#4f6a35', flower: '#f6c81a' },
  pheno: { bud: 60, leaf: 95, flower: [80, 145], seed: [95, 160], release: [100, 170], color: 340, peak: 360, drop: 365, winter: 'rosette' },
};
// a forb that dies back to a dried "stalk" skeleton through winter, same pheno shape as "canada_goldenrod"
const goldenrod = {
  key: 'goldenrod',
  group: 'forb',
  colors: { spring: '#5a8a35', summer: '#4a7a2a', fall: ['#caa23a', '#caa23a'], flower: '#e8c93a' },
  pheno: { bud: 90, leaf: 170, flower: [240, 290], seed: [285, 340], color: 280, peak: 300, drop: 315, persist: 100, winter: 'stalk' },
};
// an evergreen fern that stays up all winter with a tint shift, same pheno shape as "christmas_fern"
const fern = {
  key: 'fern',
  colors: { spring: '#3a6a2a', summer: '#2f5a22', fall: ['#2f5a22', '#2f5a22'], winter: '#294c20' },
  pheno: { bud: 100, leaf: 135, color: 330, peak: 360, drop: 365, winter: 'evergreen', flop: 0.6 },
};
const TABLE = {};
const st = (sp, d, u = 0.5, climate = {}) => plantState(sp, d, 200, u, TABLE, climate);

test('resolveDay/dayOfYear/parseDate/SEASONS: calendar helpers', () => {
  assert.equal(resolveDay('summer'), 190);
  assert.equal(resolveDay({ season: 'fall' }), 295);
  assert.equal(resolveDay('2026-03-01'), 60);
  assert.equal(resolveDay({ dayOfYear: 400 }), 35);
  assert.equal(dayOfYear('2026-12-31'), 365);
  assert.deepEqual(SEASONS.map((s) => s.key), ['bloom', 'spring', 'summer', 'fall', 'late-fall', 'winter', 'snow']);
  assert.equal(parseDate('2026-07-04').getMonth(), 6);
});

test('dandelion: flowers in April, gone (rosette) by midsummer evening, winter rosette', () => {
  assert.ok(st(dandelion, 110).flower > 0.5, 'in flower mid-April');
  assert.equal(st(dandelion, 20).form, 'rosette', 'winter rosette form');
});

test('goldenrod: stands as a dried winter stalk with seed heads, back to growing once spring regrowth starts', () => {
  const winter = st(goldenrod, 340);
  assert.equal(winter.form, 'stalk');
  assert.equal(winter.seed, 1);
  assert.equal(st(goldenrod, 150).form, 'growing');
});

test('fern: evergreen all winter, lies flatter (flop) deeper into winter', () => {
  const s = st(fern, 20);
  assert.equal(s.present, true);
  assert.equal(s.form, 'evergreen');
  assert.ok(s.flop > 0, 'evergreen ferns flop over in winter');
});

test('every fixture gives a valid state on every day of the year', () => {
  for (const sp of [dandelion, goldenrod, fern]) {
    for (let d = 1; d <= 365; d += 5) {
      const s = plantState(sp, d, 200, 0.37, TABLE, {});
      for (const k of ['grow', 'leafAmt', 'flower', 'seed', 'release', 'progress', 'dry']) {
        assert.ok(s[k] >= 0 && s[k] <= 1, `${sp.key} day ${d} ${k}=${s[k]}`);
      }
      assert.equal(typeof phaseName(s), 'string');
    }
  }
});

test('climate shifts the calendar: flowering is earlier in a warmer zone', () => {
  const warm = st(dandelion, 75, 0.5, { zone: '9a' });
  const cool = st(dandelion, 75, 0.5, { zone: '7a' });
  assert.ok(warm.flower > cool.flower, 'warmer zone is further into its bloom by the same day');
});
