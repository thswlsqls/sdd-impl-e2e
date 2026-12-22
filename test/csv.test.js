import { test } from "node:test";
import assert from "node:assert/strict";
import { parseCsv } from "../src/csv.js";

test("parseCsv reads quoted fields and doubled quotes", () => {
  assert.deepEqual(parseCsv('a,b\n1,"x,""y"""'), [["a", "b"], ["1", 'x,"y"']]);
});

test("parseCsv handles CRLF, trailing break, BOM and breaks inside quotes", () => {
  assert.deepEqual(parseCsv("a,b\r\n1,2\r\n"), [["a", "b"], ["1", "2"]]);
  assert.deepEqual(parseCsv("\ufeffa\n1"), [["a"], ["1"]]);
  assert.deepEqual(parseCsv('a\n"x\ny"'), [["a"], ["x\ny"]]);
});

test("parseCsv supports delimiter and trim options", () => {
  assert.deepEqual(parseCsv("a; b", { delimiter: ";", trim: true }), [["a", "b"]]);
});

test("parseCsv header mode returns objects", () => {
  assert.deepEqual(parseCsv("a,b\n1,2", { header: true }), [{ a: "1", b: "2" }]);
});

test("parseCsv header mode rejects a short row with its line", () => {
  assert.throws(() => parseCsv("a,b\n1,2\n3", { header: true }), (e) => e instanceof SyntaxError && /line 3/.test(e.message));
});

test("parseCsv rejects unterminated quotes and text after a closing quote", () => {
  assert.throws(() => parseCsv('a\n"x'), SyntaxError);
  assert.throws(() => parseCsv('"x"y'), SyntaxError);
});

test("parseCsv rejects invalid delimiters", () => {
  assert.throws(() => parseCsv("a", { delimiter: ";;" }), RangeError);
  assert.throws(() => parseCsv("a", { delimiter: '"' }), RangeError);
  assert.throws(() => parseCsv("a", { delimiter: "\n" }), RangeError);
});

test("parseCsv keeps a final quoted empty field as a row", () => {
  assert.deepEqual(parseCsv('a\n""'), [["a"], [""]]);
  assert.deepEqual(parseCsv('a\n""', { header: true }), [{ a: "" }]);
});

test("parseCsv trim leaves quoted fields untouched", () => {
  assert.deepEqual(parseCsv('" a "', { trim: true }), [[" a "]]);
  assert.deepEqual(parseCsv('" a ", b', { trim: true }), [[" a ", "b"]]);
});
