import { test } from "node:test";
import assert from "node:assert/strict";
import { parseCsv, stringifyCsv, selectColumns, sortRows, groupRows } from "../src/csv.js";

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

test("selectColumns keeps named columns and rejects unknown ones", () => {
  assert.deepEqual(selectColumns([{ a: "1", b: "2" }, { a: "3", b: "4" }], ["b"]), [{ b: "2" }, { b: "4" }]);
  assert.deepEqual(selectColumns([["a", "b"], ["1", "2"]], [1]), [["b"], ["2"]]);
  assert.throws(() => selectColumns([{ a: "1" }], ["z"]), RangeError);
});

test("sortRows sorts by number descending, empty last, stable", () => {
  const rows = [{ id: 1, n: "5" }, { id: 2, n: "" }, { id: 3, n: "9" }, { id: 4, n: "5" }, { id: 5 }];
  const ids = (out) => out.map((r) => r.id);
  assert.deepEqual(ids(sortRows(rows, [{ column: "n", direction: "desc", type: "number" }])), [3, 1, 4, 2, 5]);
  assert.deepEqual(ids(sortRows(rows, [{ column: "n", type: "number" }])), [1, 4, 3, 2, 5]);
  assert.deepEqual(rows.map((r) => r.id), [1, 2, 3, 4, 5]);
});

test("sortRows compares strings and breaks ties with later keys", () => {
  const rows = [{ a: "b", n: "2" }, { a: "a", n: "1" }, { a: "b", n: "1" }];
  const out = sortRows(rows, [{ column: "a" }, { column: "n", type: "number" }]);
  assert.deepEqual(out, [{ a: "a", n: "1" }, { a: "b", n: "1" }, { a: "b", n: "2" }]);
  assert.throws(() => sortRows(rows, [{ column: "a", type: "date" }]), RangeError);
});

test("sortRows rejects invalid type or direction even for 0 or 1 rows", () => {
  assert.throws(() => sortRows([{ a: 1 }], [{ column: "a", type: "date" }]), RangeError);
  assert.throws(() => sortRows([], [{ column: "a", direction: "up" }]), RangeError);
  const rows = [{ a: "x", b: 1 }, { a: "y", b: 2 }];
  assert.throws(() => sortRows(rows, [{ column: "a" }, { column: "b", type: "date" }]), RangeError);
});

test("sortRows puts non-numeric values last for type number regardless of input order", () => {
  const key = [{ column: "n", type: "number" }];
  const vals = (rows) => sortRows(rows, key).map((r) => r.n);
  assert.deepEqual(vals([{ n: "abc" }, { n: "2" }, { n: "1" }]), ["1", "2", "abc"]);
  assert.deepEqual(vals([{ n: "2" }, { n: "abc" }, { n: "1" }]), ["1", "2", "abc"]);
  assert.deepEqual(vals([{ n: "2" }, { n: "1" }, { n: "abc" }]), ["1", "2", "abc"]);
});

test("groupRows sums and counts per group in first-seen order", () => {
  const rows = [{ k: "a", v: "1" }, { k: "b", v: "2" }, { k: "a", v: "3" }];
  assert.deepEqual(groupRows(rows, "k", { sum: ["v"], count: true }), [
    { k: "a", v: 4, count: 2 },
    { k: "b", v: 2, count: 1 },
  ]);
  assert.deepEqual(groupRows(rows, "k"), [{ k: "a" }, { k: "b" }]);
});
