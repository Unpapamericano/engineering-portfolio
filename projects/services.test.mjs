import test from "node:test";
import assert from "node:assert/strict";
import {summarizeCohort} from "./service-statistics.mjs";

test("unknown overlap returns sharp empirical bounds, including forced overlap", () => {
  assert.deepEqual(summarizeCohort(100, 80, 60), {bounds: [0.4, 0.6]});
  assert.deepEqual(summarizeCohort(100, 40, 30), {bounds: [0, 0.3]});
});
test("matched observations yield joint and conditional rates, association and uncertainty", () => {
  const stats = summarizeCohort(100, 40, 30, 20);
  assert.equal(stats.joint, 0.2);
  assert.equal(stats.conditional, 0.5);
  assert.ok(Math.abs(stats.phi - 0.35635) < 0.0001);
  assert.ok(Math.abs(stats.interval[0] - 0.13337) < 0.0001);
  assert.ok(Math.abs(stats.interval[1] - 0.28883) < 0.0001);
});
test("zero counts and constant signals retain meaningful endpoints", () => {
  const stats = summarizeCohort(10, 0, 4, 0);
  assert.equal(stats.phi, null);
  assert.equal(stats.conditional, null);
  assert.equal(stats.interval[0], 0);
  assert.equal(summarizeCohort(10, 10, 10, 10).interval[1], 1);
  assert.equal(summarizeCohort(10, 5, 5, 0).phi, -1);
});
test("rejects fractional, inconsistent and missing cohort sizes", () => {
  for (const input of [[0,0,0],[10,11,0],[10,4,4,5],[10,8,8,5],[10,2.1,2],[NaN,0,0]]) {
    assert.throws(() => summarizeCohort(...input), RangeError);
  }
});
