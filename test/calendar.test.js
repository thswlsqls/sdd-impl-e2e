import { test } from "node:test";
import assert from "node:assert/strict";
import { daysInMonth, isValidDate } from "../src/calendar.js";

test("daysInMonth handles leap years", () => {
  assert.equal(daysInMonth(2024, 2), 29);
  assert.equal(daysInMonth(1900, 2), 28);
  assert.equal(daysInMonth(2000, 2), 29);
});

test("daysInMonth returns 30 or 31 for other months", () => {
  assert.equal(daysInMonth(2023, 1), 31);
  assert.equal(daysInMonth(2023, 4), 30);
});

test("daysInMonth throws RangeError for a month outside 1-12", () => {
  assert.throws(() => daysInMonth(2024, 13), RangeError);
  assert.throws(() => daysInMonth(2024, 0), RangeError);
});

test("isValidDate checks the real calendar", () => {
  assert.equal(isValidDate("2023-02-29"), false);
  assert.equal(isValidDate("2024-02-29"), true);
  assert.equal(isValidDate("2024-13-01"), false);
  assert.equal(isValidDate("2024-04-31"), false);
});

test("isValidDate rejects anything but YYYY-MM-DD strings", () => {
  assert.equal(isValidDate("2024-2-9"), false);
  assert.equal(isValidDate(null), false);
});
