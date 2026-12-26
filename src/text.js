// Text helpers. Length is String.prototype.length.
export function truncate(text, max, { ellipsis = "...", words = false } = {}) {
  if (!Number.isInteger(max) || max < 0 || max < ellipsis.length) {
    throw new RangeError(
      `max (${max}) must be a non-negative integer of at least ${ellipsis.length}`,
    );
  }
  if (text.length <= max) return text;

  const limit = max - ellipsis.length;
  if (words) {
    // Look one character past the limit so a word that ends right there is kept.
    const space = text.slice(0, limit + 1).search(/\s\S*$/);
    if (space !== -1) return text.slice(0, space).trimEnd() + ellipsis;
  }
  return text.slice(0, limit) + ellipsis;
}

export function countWords(text) {
  return text.match(/\S+/g)?.length ?? 0;
}
