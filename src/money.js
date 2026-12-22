// Money helpers. All amounts are integer cents.
export function splitCents(total, parts) {
  if (!Number.isInteger(parts) || parts <= 0) {
    throw new RangeError(`parts (${parts}) must be a positive integer`);
  }
  if (!Number.isInteger(total) || total < 0) {
    throw new RangeError(`total (${total}) must be a non-negative integer`);
  }
  const base = Math.floor(total / parts);
  const extra = total - base * parts;
  return Array.from({ length: parts }, (_, i) => (i < extra ? base + 1 : base));
}

export function formatCents(cents) {
  const abs = Math.abs(cents);
  const dollars = Math.floor(abs / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const rest = String(abs % 100).padStart(2, "0");
  return `${cents < 0 ? "-" : ""}$${dollars}.${rest}`;
}
