import { test } from "node:test";
import assert from "node:assert/strict";
import { roundTo } from "../src/round.js";

test("roundTo rounds down and up to the given digits", () => {
  assert.equal(roundTo(1.234, 2), 1.23);
  assert.equal(roundTo(1.236, 2), 1.24);
});

test("roundTo rejects digits outside 0..6 or non-integer", () => {
  assert.throws(() => roundTo(1, 7), RangeError);
  assert.throws(() => roundTo(1, 1.5), RangeError);
  assert.throws(() => roundTo(1, -1), RangeError);
});

test("roundTo rounds the tie 2.5 to even", () => {
  assert.equal(roundTo(2.5, 0), 2);
});

test("roundTo rounds the tie 3.5 to even", () => {
  assert.equal(roundTo(3.5, 0), 4);
});

test("roundTo rounds the tie -2.5 to even", () => {
  assert.equal(roundTo(-2.5, 0), -2);
});

test("roundTo never returns -0", () => {
  assert.equal(roundTo(-0.4, 0), 0);
});
