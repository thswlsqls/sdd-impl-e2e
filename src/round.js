// Rounding helper shared by price and score code.
/**
 * Round `value` to `digits` decimal places (integer 0..6, else RangeError).
 * Tie rule: exact ties round half to even (banker's rounding), the rule used
 * by the finance team's ledger export: 2.5 -> 2, 3.5 -> 4, -2.5 -> -2.
 */
export function roundTo(value, digits) {
  if (!Number.isInteger(digits) || digits < 0 || digits > 6) {
    throw new RangeError(`digits (${digits}) must be an integer from 0 to 6`);
  }
  const factor = 10 ** digits;
  const scaled = value * factor;
  const floor = Math.floor(scaled);
  const diff = scaled - floor;
  let rounded;
  if (diff === 0.5) rounded = floor % 2 === 0 ? floor : floor + 1;
  else rounded = diff < 0.5 ? floor : floor + 1;
  return rounded / factor + 0; // + 0 turns -0 into 0
}
