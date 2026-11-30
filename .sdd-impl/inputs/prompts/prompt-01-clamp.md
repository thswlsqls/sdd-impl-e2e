# prompt-01

## Run
`/sdd-impl:impl task=01 modules=root type=feat`

## Read first
- `src/index.js`, `test/index.test.js`

## Questions and recommendations (used as-is when the user says "you decide")
- Q Should `clamp` accept `min === max`? Yes, return that value (recommended) — it is a valid one-point range.

## Settled (2026-11-30, user)
- Error type for `min > max` is `RangeError`.
