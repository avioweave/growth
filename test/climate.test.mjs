// Climate math, ported verbatim from @avioweave/plants' test/seasons.test.mjs climate assertions -- same inputs,
// same expected outputs, proving the extracted copy's logic is byte-identical to the one plants (and now garden)
// already shipped and tested.
import test from 'node:test';
import assert from 'node:assert/strict';
import { zoneValue, zoneName, zoneMinTempF, zoneFromLatitude, climateShift, inZone, REFERENCE } from '../src/climate.js';

test('zone parsing and naming', () => {
  assert.equal(zoneValue('7a'), 7);
  assert.equal(zoneValue('8b'), 8.5);
  assert.equal(zoneName(9.5), '9b');
  assert.equal(zoneValue(7), 7);
  assert.ok(Number.isNaN(zoneValue('nonsense')));
});

test('zoneMinTempF: USDA extreme-minimum bands', () => {
  assert.equal(zoneMinTempF('7a'), 0);
  assert.equal(zoneMinTempF('8b'), 15);
});

test('climateShift: zone, latitude and elevation move the calendar the right direction', () => {
  assert.deepEqual(climateShift({ zone: '7a' }).spring, 0);
  assert.ok(climateShift({ zone: '9a' }).spring < -10, 'spring comes earlier in Florida');
  assert.ok(climateShift({ zone: '5a' }).spring > 10, 'later in zone 5');
  assert.ok(climateShift({ zone: '9a' }).fall > 0, 'fall later in the south');
  assert.ok(climateShift({ latitude: 30 }).spring < -30);
  assert.ok(climateShift({ elevation: 1200 }).spring > 25, 'Hopkins: later up on the ridges');
});

test('zoneFromLatitude matches the reference point', () => {
  assert.equal(zoneFromLatitude(REFERENCE.latitude), 7);
});

test('inZone: a species only grows within its own zone band', () => {
  const sp = { zones: [8, 9] };
  assert.ok(inZone(sp, '8b') && !inZone(sp, '6b'));
  assert.ok(inZone(sp, 8) && inZone(sp, 9) && !inZone(sp, 9.5));
  assert.ok(inZone(sp, null), 'no zone filter passed means always in zone');
  assert.ok(inZone({}, '8b'), 'a species with no zones field is never filtered out');
});
