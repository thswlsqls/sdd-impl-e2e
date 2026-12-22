import { test } from "node:test";
import assert from "node:assert/strict";
import { splitCents, formatCents } from "../src/money.js";

test("splitCents gives the larger shares first", () => {
  assert.deepEqual(splitCents(100, 3), [34, 33, 33]);
  assert.deepEqual(splitCents(1, 2), [1, 0]);
});

test("splitCents throws RangeError for invalid input", () => {
  assert.throws(() => splitCents(100, 0), RangeError);
  assert.throws(() => splitCents(1.5, 2), RangeError);
});

test("formatCents prints dollars with separators", () => {
  assert.equal(formatCents(123456789), "$1,234,567.89");
});

test("formatCents puts the minus sign before the dollar sign", () => {
  assert.equal(formatCents(-5), "-$0.05");
});
