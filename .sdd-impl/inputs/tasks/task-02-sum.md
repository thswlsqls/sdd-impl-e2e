# task-02: sum helper

- Order: 2 · Depends on: task-01 · Size: 0.1 · Modules/packages: root · type: `feat`
- Basis: README.md
- Check commands: `npm test`

## Goal
Callers can add up an array of numbers, optionally keeping the result inside a range using `clamp`.

## Requirements
- Export `sum(values, range)` from `src/index.js`. It returns the total of `values` (0 for an empty array).
- When `range` is given as `{ min, max }`, return `clamp(total, range.min, range.max)`. Reuse `clamp` from task-01; don't reimplement it.
- Tests go in `test/index.test.js`.

## Acceptance criteria
- AC1: `sum([1, 2, 3])` returns 6 and `sum([])` returns 0.
- AC2: `sum([5, 10], { min: 0, max: 12 })` returns 12.

## Constraints and stop conditions
- Don't change `add` or `clamp` behavior. No dependencies.

## Contract impact
- none

## Out of scope
- Non-array input.
