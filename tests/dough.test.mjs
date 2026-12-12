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
  const result = calculateDough({ count: 999, hydration: 80, yeast: 1.5 });
  assert.equal(result.flour, 166500);
  assert.equal(result.water, 133200);
  assert.equal(result.salt, 4995);
  assert.equal(result.yeast, 249.75);
  assert.equal(result.ballWeight, 304944.75 / 999);
});
