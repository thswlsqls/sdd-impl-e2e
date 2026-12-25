import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { findUntested } from "../scripts/check-exports.mjs";

// This file is itself scanned by the check, so fixture names must not match real exports.
const script = fileURLToPath(new URL("../scripts/check-exports.mjs", import.meta.url));

function fixture(t, src, tests) {
  const root = mkdtempSync(join(tmpdir(), "check-exports-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const [dir, files] of [["src", src], ["test", tests]]) {
    mkdirSync(join(root, dir));
    for (const [file, text] of Object.entries(files)) {
      writeFileSync(join(root, dir, file), text);
    }
  }
  return { root, srcDir: join(root, "src"), testDir: join(root, "test") };
}

test("findUntested returns untested exports sorted by file, then name", (t) => {
  const dirs = fixture(
    t,
    {
      "b.js": "export function fixtureZeta() {}\nexport function fixtureBeta() {}\n",
      "a.js": "export function fixtureGamma() {}\nexport function fixtureAlpha() {}\n",
    },
    { "a.test.js": "fixtureAlpha();\n" },
  );
  assert.deepEqual(findUntested(dirs), [
    { file: "a.js", name: "fixtureGamma" },
    { file: "b.js", name: "fixtureBeta" },
    { file: "b.js", name: "fixtureZeta" },
  ]);
});

test("findUntested returns [] when every export is named in a test", (t) => {
  const dirs = fixture(
    t,
    { "a.js": "export function fixtureAlpha() {}\nexport function $fixture() {}\n" },
    { "a.test.js": "fixtureAlpha();\n", "b.test.js": "$fixture();\n" },
  );
  assert.deepEqual(findUntested(dirs), []);
});

test("findUntested ignores longer names and files that are not tests", (t) => {
  const dirs = fixture(
    t,
    { "a.js": "export function fixtureAlpha() {}\n" },
    { "a.test.js": "fixtureAlphaAll();\n", "helper.js": "fixtureAlpha();\n" },
  );
  assert.deepEqual(findUntested(dirs), [{ file: "a.js", name: "fixtureAlpha" }]);
});

test("the script prints each untested export and exits 1, also through a symlink", (t) => {
  const { root } = fixture(t, { "a.js": "export function fixtureAlpha() {}\n" }, {});
  mkdirSync(join(root, "scripts"));
  copyFileSync(script, join(root, "scripts", "check-exports.mjs"));
  symlinkSync(join(root, "scripts"), join(root, "linked"));
  for (const dir of ["scripts", "linked"]) {
    const run = spawnSync(process.execPath, [join(root, dir, "check-exports.mjs")], { encoding: "utf8" });
    assert.equal(run.status, 1);
    assert.equal(run.stdout, "src/a.js: fixtureAlpha is not named in test/\n");
  }
});

test("the script exits 0 on this repository", () => {
  const run = spawnSync(process.execPath, [script], { encoding: "utf8" });
  assert.equal(run.stdout, "");
  assert.equal(run.status, 0);
});
