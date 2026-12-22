import { test } from "node:test";
import assert from "node:assert/strict";
import { slugify } from "../src/slug.js";

test("slugify strips diacritics, lowercases and joins runs with one dash", () => {
  assert.equal(slugify("Crème Brûlée, 2 ways!"), "creme-brulee-2-ways");
});

test("slugify cuts at the last whole word that fits maxLength", () => {
  assert.equal(slugify("one two three", { maxLength: 9 }), "one-two");
});

test("slugify hard-cuts a first word longer than maxLength", () => {
  assert.equal(slugify("abcdefgh", { maxLength: 3 }), "abc");
});

test("slugify returns an empty string when no a-z0-9 remains", () => {
  assert.equal(slugify("!!!"), "");
});
