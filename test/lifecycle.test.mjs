// Lifecycle stage resolution: boundary correctness, maturity-blend math, and the two example configs behaving
// as genuinely different shapes (different stage count AND different meaning), not just rescaled numbers.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  stageAt, validateStages, blend, daysToYears, yearsToDays,
  HUMAN_LIFE_STAGES, HONEYBEE_WORKER_LIFECYCLE,
} from '../src/lifecycle.js';

const SIMPLE = [
  { name: 'a', minAgeYears: 0 },
  { name: 'b', minAgeYears: 2 },
  { name: 'c', minAgeYears: 5 },
];

test('validateStages rejects malformed configs with a specific reason', () => {
  assert.throws(() => validateStages([]), /non-empty/);
  assert.throws(() => validateStages([{ name: 'x', minAgeYears: 1 }]), /first stage must start at/);
  assert.throws(() => validateStages([{ name: 'x', minAgeYears: 0 }, { name: 'y', minAgeYears: 0 }]), /strictly greater/);
  assert.throws(() => validateStages([{ minAgeYears: 0 }]), /needs a string name/);
  assert.throws(() => validateStages([{ name: 'x', minAgeYears: 0 }, { name: 'y' }]), /finite minAgeYears/);
});

test('stageAt: resolves the right stage away from boundaries', () => {
  assert.equal(stageAt(SIMPLE, 0).stage, 'a');
  assert.equal(stageAt(SIMPLE, 1).stage, 'a');
  assert.equal(stageAt(SIMPLE, 3).stage, 'b');
  assert.equal(stageAt(SIMPLE, 10).stage, 'c');
});

test('stageAt: exact boundary ages belong to the stage that STARTS there', () => {
  assert.equal(stageAt(SIMPLE, 2).stage, 'b', 'age 2.0 is the first moment of stage b, not still a');
  assert.equal(stageAt(SIMPLE, 5).stage, 'c');
  assert.equal(stageAt(SIMPLE, 1.999999).stage, 'a', 'just before the boundary is still the old stage');
});

test('stageAt: negative or missing age clamps to 0, never throws on the age itself', () => {
  assert.equal(stageAt(SIMPLE, -5).stage, 'a');
  assert.equal(stageAt(SIMPLE, -5).ageYears, 0);
  assert.throws(() => stageAt(SIMPLE, NaN), /finite number/);
});

test('maturity: 0 right at a stage\'s own start, approaches 1 approaching the next stage, exactly 1 in the open-ended last stage', () => {
  assert.equal(stageAt(SIMPLE, 2).maturity, 0);
  assert.ok(stageAt(SIMPLE, 3.5).maturity > 0 && stageAt(SIMPLE, 3.5).maturity < 1);
  assert.ok(Math.abs(stageAt(SIMPLE, 4.999).maturity - 1) < 0.01);
  assert.equal(stageAt(SIMPLE, 999).maturity, 1, 'the last, open-ended stage is always fully mature');
  assert.equal(stageAt(SIMPLE, 2).nextStage, 'c');
  assert.equal(stageAt(SIMPLE, 10).nextStage, null);
});

test('blend(): lerps a visual value toward the next stage, pins to the final value once open-ended', () => {
  const mid = stageAt(SIMPLE, 3); // halfway from b (2) to c (5): maturity 1/3
  assert.ok(Math.abs(blend(mid, 10, 40) - (10 + (40 - 10) * mid.maturity)) < 1e-9);
  const atC = stageAt(SIMPLE, 100);
  assert.equal(blend(atC, 10, 40), 40, 'no next stage: blend pins to the target value');
});

test('day/year unit helpers round-trip', () => {
  assert.ok(Math.abs(daysToYears(365) - 1) < 1e-9);
  assert.ok(Math.abs(yearsToDays(1) - 365) < 1e-9);
});

test('human and honeybee example configs are valid and genuinely different shapes, not rescaled copies', () => {
  validateStages(HUMAN_LIFE_STAGES);
  validateStages(HONEYBEE_WORKER_LIFECYCLE);
  assert.notEqual(HUMAN_LIFE_STAGES.length, HONEYBEE_WORKER_LIFECYCLE.length, 'different stage COUNT');
  assert.equal(HUMAN_LIFE_STAGES.length, 7);
  assert.equal(HONEYBEE_WORKER_LIFECYCLE.length, 4);
  // different MEANING: human stages are developmental ages across decades; bee stages are total-metamorphosis
  // forms across days. None of the bee's stage names appear in the human config and vice versa.
  const humanNames = new Set(HUMAN_LIFE_STAGES.map((s) => s.name));
  for (const s of HONEYBEE_WORKER_LIFECYCLE) assert.ok(!humanNames.has(s.name));
  // the bee's entire egg-to-adult span is under a week and a half; nowhere close to a linearly-scaled human span
  const beeAdultAge = HONEYBEE_WORKER_LIFECYCLE[3].minAgeYears;
  assert.ok(beeAdultAge < 0.1, 'bee reaches its final stage in a fraction of a year, not a rescaled human decade');
});

test('human reference stages resolve real-world ages sensibly', () => {
  assert.equal(stageAt(HUMAN_LIFE_STAGES, 0.5).stage, 'baby');
  assert.equal(stageAt(HUMAN_LIFE_STAGES, 6).stage, 'child');
  assert.equal(stageAt(HUMAN_LIFE_STAGES, 16).stage, 'teen');
  assert.equal(stageAt(HUMAN_LIFE_STAGES, 25).stage, 'young-adult');
  assert.equal(stageAt(HUMAN_LIFE_STAGES, 40).stage, 'mature');
  assert.equal(stageAt(HUMAN_LIFE_STAGES, 55).stage, 'midlife');
  assert.equal(stageAt(HUMAN_LIFE_STAGES, 80).stage, 'senior');
});

test('honeybee worker stages resolve real-world ages (in days, converted) sensibly', () => {
  assert.equal(stageAt(HONEYBEE_WORKER_LIFECYCLE, daysToYears(1)).stage, 'egg');
  assert.equal(stageAt(HONEYBEE_WORKER_LIFECYCLE, daysToYears(5)).stage, 'larva');
  assert.equal(stageAt(HONEYBEE_WORKER_LIFECYCLE, daysToYears(15)).stage, 'pupa');
  assert.equal(stageAt(HONEYBEE_WORKER_LIFECYCLE, daysToYears(25)).stage, 'adult-worker');
});
