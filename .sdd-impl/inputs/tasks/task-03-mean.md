# task-03: mean helper

- Order: 3 · Depends on: task-02 · Size: 0.1 · Modules/packages: root · type: `feat`
- Basis: README.md
- Check commands: `npm test`

## Goal
Callers can get the average of an array of numbers.

## Requirements
- Export `mean(values)` from `src/index.js`. It returns `sum(values) / values.length`, reusing `sum` from task-02.
- Throw a `RangeError` for an empty array.
- Tests go in `test/index.test.js`.

## Acceptance criteria
- AC1: `mean([2, 4, 9])` returns 5.
- AC2: `mean([])` throws `RangeError`.

## Constraints and stop conditions
- Don't change `add`, `clamp`, or `sum`. No dependencies.

## Contract impact
- none

## Out of scope
- Weighted means.
