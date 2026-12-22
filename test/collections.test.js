import { test } from "node:test";
import assert from "node:assert/strict";
import { chunk, uniqBy } from "../src/collections.js";

test("chunk splits a list into pages, last page may be short", () => {
  assert.deepEqual(chunk([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
});

test("chunk of an empty list is empty", () => {
  assert.deepEqual(chunk([], 2), []);
});

test("chunk throws RangeError unless size is a positive integer", () => {
  assert.throws(() => chunk([1], 0), RangeError);
  assert.throws(() => chunk([1], 1.5), RangeError);
});

test("chunk does not change its input", () => {
  const input = [1, 2, 3];
  chunk(input, 2);
  assert.deepEqual(input, [1, 2, 3]);
});

test("uniqBy keeps the first item per key", () => {
  const items = [{ id: 1, a: 1 }, { id: 1, a: 2 }, { id: 2, a: 3 }];
  assert.deepEqual(uniqBy(items, (x) => x.id), [items[0], items[2]]);
});

test("uniqBy treats NaN keys as equal", () => {
  assert.deepEqual(uniqBy([NaN, NaN, 1], (x) => x), [NaN, 1]);
});

test("uniqBy does not change its input", () => {
  const input = [1, 1, 2];
  uniqBy(input, (x) => x);
  assert.deepEqual(input, [1, 1, 2]);
});
