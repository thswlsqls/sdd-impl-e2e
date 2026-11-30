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

export function sum(values, range) {
  const total = values.reduce((acc, v) => acc + v, 0);
  if (range === undefined) return total;
  return clamp(total, range.min, range.max);
}

export function mean(values) {
  if (values.length === 0) {
    throw new RangeError("mean of an empty array is undefined");
  }
  return sum(values) / values.length;
}
