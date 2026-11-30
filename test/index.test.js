import { test } from "node:test";
import assert from "node:assert/strict";
import { add, clamp, sum, mean } from "../src/index.js";

test("add sums two numbers", () => {
  assert.equal(add(2, 3), 5);
});

test("clamp keeps a value inside the range", () => {
  assert.equal(clamp(5, 0, 10), 5);
  assert.equal(clamp(-1, 0, 10), 0);
  assert.equal(clamp(11, 0, 10), 10);
});

test("clamp accepts a one-point range", () => {
  assert.equal(clamp(3, 7, 7), 7);
});

test("clamp throws RangeError when min > max", () => {
  assert.throws(() => clamp(1, 5, 0), RangeError);
});

test("sum adds up an array of numbers", () => {
  assert.equal(sum([1, 2, 3]), 6);
  assert.equal(sum([]), 0);
});

test("sum clamps the total into the given range", () => {
  assert.equal(sum([5, 10], { min: 0, max: 12 }), 12);
});

test("mean averages an array of numbers", () => {
  assert.equal(mean([2, 4, 9]), 5);
});

test("mean throws RangeError for an empty array", () => {
  assert.throws(() => mean([]), RangeError);
});
