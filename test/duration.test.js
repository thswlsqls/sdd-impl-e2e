import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseDuration,
  parseIsoDuration,
  sumDurations,
  compareDurations,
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
