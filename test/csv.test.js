import { test } from "node:test";
import assert from "node:assert/strict";
import { parseCsv, stringifyCsv } from "../src/csv.js";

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

test("stringifyCsv quotes only when needed and writes null as empty", () => {
  assert.equal(stringifyCsv([["a", "x,y"], [null, 2]]), 'a,"x,y"\n,2');
  assert.equal(stringifyCsv([[undefined, 'q"r', "l\nm"]]), ',"q""r","l\nm"');
  assert.equal(stringifyCsv([["a"], ["b"]], { delimiter: ";", eol: "\r\n" }), "a\r\nb");
});

test("stringifyCsv writes Date as ISO and rejects other objects", () => {
  assert.equal(stringifyCsv([[new Date(0)]]), "1970-01-01T00:00:00.000Z");
  assert.throws(() => stringifyCsv([[{}]]), TypeError);
  assert.throws(() => stringifyCsv([[["x"]]]), TypeError);
});

test("stringifyCsv builds a union header for object rows", () => {
  assert.equal(stringifyCsv([{ a: 1 }, { b: 2, a: 3 }]), "a,b\n1,\n3,2");
  assert.equal(stringifyCsv([{ a: 1, b: 2 }], { columns: ["b"] }), "b\n2");
});

test("stringifyCsv rejects invalid delimiters", () => {
  assert.throws(() => stringifyCsv([["a"]], { delimiter: "ab" }), RangeError);
});

test("parseCsv reads back what stringifyCsv wrote", () => {
  const rows = [["a,b", 'q"r', "l1\nl2", "c\r\nd"], ["", "x", " y ", ""], [""]];
  assert.deepEqual(parseCsv(stringifyCsv(rows)), rows);
  assert.deepEqual(parseCsv(stringifyCsv(rows, { delimiter: ";", eol: "\r\n" }), { delimiter: ";" }), rows);
});
