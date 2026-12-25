import { test } from "node:test";
import assert from "node:assert/strict";
import { formatTable } from "../src/table.js";

test("formatTable aligns columns under a header", () => {
  const rows = [{ a: "x", b: 10 }, { a: "long", b: 2 }];
  assert.equal(formatTable(rows, { align: { b: "right" } }), "a      b\n----  --\nx     10\nlong   2");
});

test("formatTable uses the union of keys and leaves no spaces at line ends", () => {
  assert.equal(formatTable([{ a: 1 }, { b: 2 }]), "a  b\n-  -\n1\n   2");
});

test("formatTable follows the columns option and treats null as empty", () => {
  const rows = [{ a: null, b: "y", c: "z" }];
  assert.equal(formatTable(rows, { columns: ["b", "a", "toString"], header: false }), "y");
});

test("formatTable cuts cells and names to maxWidth", () => {
  assert.equal(formatTable([{ a: "abcdef" }], { maxWidth: 4, header: false }), "abc…");
  assert.equal(formatTable([{ column: "abcd" }], { maxWidth: 4 }), "col…\n----\nabcd");
});

test("formatTable throws RangeError for an invalid maxWidth", () => {
  for (const maxWidth of [0, -1, 1.5, null]) {
    assert.throws(() => formatTable([], { maxWidth }), RangeError);
  }
});

test("formatTable returns an empty string for no rows and no columns", () => {
  assert.equal(formatTable([]), "");
});

test("formatTable prints the header for no rows with columns", () => {
  assert.equal(formatTable([], { columns: ["ab"] }), "ab\n--");
});

test("formatTable throws RangeError for an unknown alignment, even without rows", () => {
  assert.throws(() => formatTable([], { align: { a: "middle" } }), RangeError);
});

test("formatTable writes a line break inside a cell or name as one space", () => {
  assert.equal(formatTable([{ x: "a\nb" }], { header: false }), "a b");
  assert.equal(formatTable([{ "c\r\nd": "e\rf" }]), "c d\n---\ne f");
});
