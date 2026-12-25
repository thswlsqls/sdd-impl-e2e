import { test } from "node:test";
import assert from "node:assert/strict";
import { truncate } from "../src/text.js";

test("truncate shortens a long text, ellipsis included in max", () => {
  assert.equal(truncate("hello world", 8), "hello...");
});

test("truncate returns a text that fits unchanged", () => {
  assert.equal(truncate("hello", 5), "hello");
});

test("truncate accepts a custom ellipsis", () => {
  assert.equal(truncate("hello world", 8, { ellipsis: "…" }), "hello w…");
  assert.equal(truncate("hello", 3, { ellipsis: "" }), "hel");
});

test("truncate with words cuts at the last whitespace before the limit", () => {
  assert.equal(truncate("hello brave world", 14, { words: true }), "hello brave...");
  assert.equal(truncate("hello brave world", 13, { words: true }), "hello...");
});

test("truncate with words drops all whitespace before the ellipsis", () => {
  assert.equal(truncate("hello \t\n world", 11, { words: true }), "hello...");
});

test("truncate with words cuts a text without whitespace at the limit", () => {
  assert.equal(truncate("abcdefghij", 8, { words: true }), "abcde...");
});

test("truncate throws RangeError for an invalid max", () => {
  assert.throws(() => truncate("abc", -1), RangeError);
  assert.throws(() => truncate("abc", 1.5), RangeError);
  assert.throws(() => truncate("abcdef", 2), RangeError);
});
