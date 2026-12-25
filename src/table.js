// Plain text tables. Width is String.prototype.length.
export function formatTable(rows, { columns, align = {}, maxWidth, header = true } = {}) {
  for (const value of Object.values(align)) {
    if (value !== "left" && value !== "right") throw new RangeError(`unknown alignment: ${value}`);
  }
  if (maxWidth !== undefined && (!Number.isInteger(maxWidth) || maxWidth < 1)) {
    throw new RangeError(`maxWidth (${maxWidth}) must be a positive integer`);
  }
  const names = columns ?? [...new Set(rows.flatMap((r) => Object.keys(r)))];
  if (names.length === 0) return "";

  const toCell = (value) => {
    const text = String(value ?? "").replace(/\r\n|\r|\n/g, " ");
    if (maxWidth === undefined || text.length <= maxWidth) return text;
    return `${text.slice(0, maxWidth - 1)}…`;
  };
  const head = header ? names.map(toCell) : [];
  const body = rows.map((r) => names.map((n) => toCell(Object.hasOwn(r, n) ? r[n] : undefined)));
  const widths = names.map((_, k) =>
    body.reduce((width, cells) => Math.max(width, cells[k].length), head[k]?.length ?? 0),
  );

  const toLine = (cells) =>
    cells
      .map((cell, k) => (align[names[k]] === "right" ? cell.padStart(widths[k]) : cell.padEnd(widths[k])))
      .join("  ")
      .replace(/ +$/, "");
  const lines = body.map(toLine);
  if (header) lines.unshift(toLine(head), toLine(widths.map((w) => "-".repeat(w))));
  return lines.join("\n");
}
