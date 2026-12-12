import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateDough, doughDefaults } from "../src/dough.ts";

test("reproduces the original Teigplaner V8 defaults", () => {
  const result = calculateDough(doughDefaults);
  assert.deepEqual(result, {
    flour: 1000, water: 610, salt: 30, yeast: 0.5,
    total: 1640.5, ballWeight: 1640.5 / 6,
  });
});

test("accepts the full pizza plan count and retains the original salt and yeast ratios", () => {
  const result = calculateDough({ ...doughDefaults, count: 999, hydration: 80, yeast: 1.5 });
  assert.equal(result.flour, 166500);
  assert.equal(result.water, 133200);
  assert.equal(result.salt, 4995);
  assert.equal(result.yeast, 249.75);
  assert.equal(result.ballWeight, 304944.75 / 999);
});

test("target weight includes water, salt, and yeast and stays fixed when ratios change", () => {
  const settings = { ...doughDefaults, count: 8, targetBallWeight: 250 };
  const standard = calculateDough(settings);
  const wetter = calculateDough({ ...settings, hydration: 72.5, yeast: 1.2 });

  assert.equal(standard.total, 2000);
  assert.equal(wetter.total, 2000);
  assert.equal(wetter.ballWeight, 250);
  assert.ok(wetter.flour < standard.flour);
  assert.equal(wetter.water, wetter.flour * 0.725);
  assert.equal(wetter.salt, wetter.flour * 0.03);
  assert.equal(wetter.yeast, wetter.flour * 1.2 / 1000);
  assert.ok(Math.abs(wetter.flour + wetter.water + wetter.salt + wetter.yeast - 2000) < 1e-10);
});

test("supports a single fractional dough ball with no yeast", () => {
  const result = calculateDough({ ...doughDefaults, count: 1, yeast: 0, targetBallWeight: 245.5 });
  assert.equal(result.ballWeight, 245.5);
  assert.equal(result.total, 245.5);
  assert.equal(result.yeast, 0);
});
