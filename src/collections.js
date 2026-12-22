// Array helpers. Each export has tests in test/.
export function chunk(list, size) {
  if (!Number.isInteger(size) || size <= 0) {
    throw new RangeError(`size (${size}) must be a positive integer`);
  }
  const pages = [];
  for (let i = 0; i < list.length; i += size) {
    pages.push(list.slice(i, i + size));
  }
  return pages;
}

export function uniqBy(list, keyFn) {
  const seen = new Set();
  const result = [];
  for (const item of list) {
    const key = keyFn(item);
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(item);
  }
  return result;
}
