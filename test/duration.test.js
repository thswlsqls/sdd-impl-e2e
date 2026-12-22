import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseDuration,
  parseIsoDuration,
  sumDurations,
  compareDurations,
  formatDuration,
  roundDuration,
  splitDuration,
} from "../src/duration.js";

test("parseDuration parses descending unit parts", () => {
  assert.equal(parseDuration("1h 30m"), 5400000);
  assert.equal(parseDuration("1h30m"), 5400000);
  assert.equal(parseDuration("-1.5s"), -1500);
  assert.equal(parseDuration("1w 1d 1h 1m 1s 1ms"), 694861001);
});

test("parseDuration rejects malformed, repeated and out-of-order text", () => {
  assert.throws(() => parseDuration("1m 1h"), SyntaxError);
  assert.throws(() => parseDuration("1h 1h"), SyntaxError);
  assert.throws(() => parseDuration(""), SyntaxError);
  assert.throws(() => parseDuration("1.5h 30m"), SyntaxError);
  assert.throws(() => parseDuration("1h x"), /position 2/);
});

test("parseDuration throws TypeError for a non-string", () => {
  assert.throws(() => parseDuration(5), TypeError);
});

test("parseIsoDuration parses ISO 8601 durations", () => {
  assert.equal(parseIsoDuration("P1DT2H"), 93600000);
  assert.equal(parseIsoDuration("PT0.5S"), 500);
  assert.equal(parseIsoDuration("P1W"), 604800000);
  assert.equal(parseIsoDuration("PT1H5M"), 3900000);
});

test("parseIsoDuration rejects years, months and malformed text", () => {
  assert.throws(() => parseIsoDuration("P1Y"), SyntaxError);
  assert.throws(() => parseIsoDuration("P"), SyntaxError);
  assert.throws(() => parseIsoDuration("PT"), SyntaxError);
  assert.throws(() => parseIsoDuration("PT1M1H"), SyntaxError);
  assert.throws(() => parseIsoDuration("P1H"), SyntaxError);
  assert.throws(() => parseIsoDuration("PT0.5M"), SyntaxError);
  assert.throws(() => parseIsoDuration(1), TypeError);
});

test("sumDurations mixes numbers and strings", () => {
  assert.equal(sumDurations(["1h", 60000]), 3660000);
  assert.equal(sumDurations([]), 0);
});

test("compareDurations returns -1, 0 or 1", () => {
  assert.equal(compareDurations("60s", "1m"), 0);
  assert.equal(compareDurations(1, "1m"), -1);
  assert.equal(compareDurations("2m", 1000), 1);
});

test("formatDuration prints short, long and iso styles", () => {
  assert.equal(formatDuration(3900000), "1h 5m");
  assert.equal(formatDuration(3900000, { style: "long" }), "1 hour 5 minutes");
  assert.equal(formatDuration(3900000, { style: "iso" }), "PT1H5M");
  assert.equal(formatDuration(90000000, { style: "long" }), "1 day 1 hour");
  assert.equal(formatDuration(1500, { style: "iso" }), "PT1.5S");
  assert.equal(formatDuration(90061001, { style: "iso" }), "P1DT1H1M1.001S");
});

test("formatDuration prints zero in each style", () => {
  assert.equal(formatDuration(0), "0ms");
  assert.equal(formatDuration(0, { style: "long" }), "0 milliseconds");
  assert.equal(formatDuration(0, { style: "iso" }), "PT0S");
});

test("formatDuration handles negatives, units and maxParts", () => {
  assert.equal(formatDuration(-90000), "-1m 30s");
  assert.equal(formatDuration(-90000, { style: "iso" }), "-PT1M30S");
  assert.equal(formatDuration(3599999, { units: ["h", "m"], maxParts: 1 }), "1h");
  assert.equal(formatDuration(3599999, { units: ["m"], maxParts: 1 }), "60m");
  assert.equal(formatDuration(5430000, { maxParts: 2 }), "1h 31m");
  assert.equal(formatDuration(600, { units: ["s"], maxParts: 1 }), "1s");
  assert.equal(formatDuration(40000, { units: ["m"], maxParts: 1 }), "1m");
  assert.equal(formatDuration(90000000, { units: ["h"] }), "25h");
  assert.throws(() => formatDuration(1, { units: [] }), RangeError);
});

test("roundDuration rounds to a unit", () => {
  assert.equal(roundDuration(90000, "m", "half-up"), 120000);
  assert.equal(roundDuration(90000, "m", "floor"), 60000);
  assert.equal(roundDuration(90000, "m", "ceil"), 120000);
  assert.equal(roundDuration(29999, "m", "half-up"), 0);
  assert.throws(() => roundDuration(1, "x", "floor"), RangeError);
  assert.throws(() => roundDuration(1, "m", "up"), RangeError);
});

test("splitDuration returns every unit", () => {
  assert.deepEqual(splitDuration(93784005), { w: 0, d: 1, h: 2, m: 3, s: 4, ms: 5 });
  assert.deepEqual(splitDuration(0), { w: 0, d: 0, h: 0, m: 0, s: 0, ms: 0 });
  assert.deepEqual(splitDuration(-1500), { w: 0, d: 0, h: 0, m: 0, s: -1, ms: -500 });
});
