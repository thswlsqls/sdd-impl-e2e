# task-01: clamp helper

- Order: 1 · Depends on: none · Size: 0.1 · Modules/packages: root · type: `feat`
- Basis: README.md
- Check commands: `npm test`

## Goal
Callers can keep a number inside a range with one call instead of writing min/max by hand.

## Requirements
- Export `clamp(value, min, max)` from `src/index.js`. It returns `min` when `value < min`, `max` when `value > max`, otherwise `value`.
- Throw a `RangeError` when `min > max`.
- Tests go in `test/index.test.js`, in the existing style (`node:test`, `node:assert/strict`).

## Acceptance criteria
- AC1: `clamp(5, 0, 10)` returns 5; `clamp(-1, 0, 10)` returns 0; `clamp(11, 0, 10)` returns 10.
- AC2: `clamp(1, 5, 0)` throws `RangeError`.

## Constraints and stop conditions
- Don't change `add` or any file outside `src/` and `test/`.
- No dependencies.

## Contract impact
- none

## Out of scope
- Non-number inputs.
