// Fails when a function exported from src/ is never named in test/.
import { readdirSync, readFileSync, realpathSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const EXPORTED_FUNCTION = /^export function\s+([A-Za-z_$][\w$]*)/gm;

function readFiles(dir, suffix) {
  return readdirSync(dir)
    .filter((file) => file.endsWith(suffix))
    .map((file) => ({ file, text: readFileSync(join(dir, file), "utf8") }));
}

// Whole identifiers only: a test naming `sumAll` does not name `sum`.
function names(text, name) {
  const escaped = name.replaceAll("$", "\\$");
  return new RegExp(`(?<![\\w$])${escaped}(?![\\w$])`).test(text);
}

export function findUntested({ srcDir, testDir }) {
  const tests = readFiles(testDir, ".test.js");
  return readFiles(srcDir, ".js")
    .flatMap(({ file, text }) =>
      Array.from(text.matchAll(EXPORTED_FUNCTION), ([, name]) => ({ file, name })),
    )
    .filter(({ name }) => !tests.some(({ text }) => names(text, name)))
    .sort((a, b) => (a.file === b.file ? (a.name < b.name ? -1 : 1) : a.file < b.file ? -1 : 1));
}

// Compare real paths, so running through a symlink cannot skip the check and exit 0.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const untested = findUntested({
    srcDir: fileURLToPath(new URL("../src", import.meta.url)),
    testDir: fileURLToPath(new URL("../test", import.meta.url)),
  });
  for (const { file, name } of untested) {
    console.log(`src/${file}: ${name} is not named in test/`);
  }
  process.exitCode = untested.length > 0 ? 1 : 0;
}
