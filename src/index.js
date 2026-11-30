// Small numeric helpers. Each export has tests in test/.
export function add(a, b) {
  return a + b;
}

export function clamp(value, min, max) {
  if (min > max) {
    throw new RangeError(`min (${min}) must not be greater than max (${max})`);
  }
  if (value < min) return min;
  if (value > max) return max;
  return value;
}
