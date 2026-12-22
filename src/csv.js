// CSV helpers (RFC 4180). No dependencies.
export function parseCsv(text, { delimiter = ",", header = false, trim = false } = {}) {
  checkDelimiter(delimiter);
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const rows = [];
  const startLines = [];
  let row = [];
  let field = "";
  let quoted = false;
  let line = 1;
  let rowLine = 1;
  let i = 0;
  const endField = () => {
    row.push(trim && !quoted ? field.trim() : field);
    field = "";
    quoted = false;
  };
  const endRow = () => {
    endField();
    rows.push(row);
    startLines.push(rowLine);
    row = [];
    rowLine = line;
  };
  while (i < text.length) {
    const ch = text[i];
    if (ch === '"' && field === "") {
      const quoteLine = line;
      quoted = true;
      i++;
      for (;;) {
        if (i >= text.length) throw new SyntaxError(`unterminated quote starting at line ${quoteLine}`);
        if (text[i] === '"') {
          if (text[i + 1] === '"') {
            field += '"';
            i += 2;
            continue;
          }
          i++;
          break;
        }
        if (text[i] === "\n") line++;
        field += text[i++];
      }
      const next = text[i];
      if (i < text.length && next !== delimiter && next !== "\n" && next !== "\r") {
        throw new SyntaxError(`unexpected text after closing quote at line ${line}`);
      }
    } else if (ch === delimiter) {
      endField();
      i++;
    } else if (ch === "\r" || ch === "\n") {
      i += ch === "\r" && text[i + 1] === "\n" ? 2 : 1;
      line++;
      endRow();
    } else {
      field += ch;
      i++;
    }
  }
  if (field !== "" || quoted || row.length > 0) endRow();
  if (!header) return rows;
  const [names = [], ...body] = rows;
  return body.map((r, n) => {
    if (r.length !== names.length) {
      throw new SyntaxError(`expected ${names.length} fields but found ${r.length} at line ${startLines[n + 1]}`);
    }
    return Object.fromEntries(names.map((name, k) => [name, r[k]]));
  });
}

function checkDelimiter(delimiter) {
  if (typeof delimiter !== "string" || delimiter.length !== 1 || /["\r\n]/.test(delimiter)) {
    throw new RangeError("delimiter must be one character other than a quote or line break");
  }
}

function toText(value) {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "object" || typeof value === "function" || typeof value === "symbol") {
    throw new TypeError("unsupported CSV value");
  }
  return String(value);
}

export function stringifyCsv(rows, { delimiter = ",", columns, eol = "\n" } = {}) {
  checkDelimiter(delimiter);
  const escape = (text, alone) =>
    text.includes(delimiter) || /["\r\n]/.test(text) || (alone && text === "")
      ? `"${text.replaceAll('"', '""')}"`
      : text;
  const line = (fields) => fields.map((f) => escape(toText(f), fields.length === 1)).join(delimiter);
  const objects = rows.some((r) => !Array.isArray(r));
  let names = columns;
  if (objects && !names) {
    names = [...new Set(rows.flatMap((r) => (Array.isArray(r) ? [] : Object.keys(r))))];
  }
  const lines = objects ? [line(names)] : [];
  for (const r of rows) lines.push(line(Array.isArray(r) ? r : names.map((n) => r[n])));
  return lines.join(eol);
}

export function selectColumns(rows, names) {
  const pick = (r) => {
    if (Array.isArray(r)) return names.map((n) => r[n]);
    return Object.fromEntries(names.map((n) => [n, r[n]]));
  };
  const first = rows.find((r) => !Array.isArray(r));
  if (first) {
    for (const n of names) {
      if (!rows.some((r) => Object.hasOwn(r, n))) throw new RangeError(`unknown column: ${n}`);
    }
  }
  return rows.map(pick);
}

export function sortRows(rows, keys) {
  for (const { type = "string", direction = "asc" } of keys) {
    if (type !== "string" && type !== "number") throw new RangeError(`unknown sort type: ${type}`);
    if (direction !== "asc" && direction !== "desc") throw new RangeError(`unknown sort direction: ${direction}`);
  }
  const isEmpty = (v, type) =>
    v === undefined || v === null || v === "" || (type === "number" && Number.isNaN(Number(v)));
  const indexed = rows.map((row, i) => ({ row, i }));
  indexed.sort((a, b) => {
    for (const { column, direction = "asc", type = "string" } of keys) {
      const x = a.row[column];
      const y = b.row[column];
      const xe = isEmpty(x, type);
      const ye = isEmpty(y, type);
      if (xe || ye) {
        if (xe && ye) continue;
        return xe ? 1 : -1;
      }
      const [p, q] = type === "number" ? [Number(x), Number(y)] : [String(x), String(y)];
      if (p === q) continue;
      return (p < q ? -1 : 1) * (direction === "desc" ? -1 : 1);
    }
    return a.i - b.i;
  });
  return indexed.map((e) => e.row);
}

export function groupRows(rows, column, { sum = [], count = false } = {}) {
  const groups = new Map();
  for (const r of rows) {
    const key = r[column];
    let g = groups.get(key);
    if (!g) {
      g = { [column]: key };
      for (const s of sum) g[s] = 0;
      if (count) g.count = 0;
      groups.set(key, g);
    }
    for (const s of sum) g[s] += Number(r[s]) || 0;
    if (count) g.count++;
  }
  return [...groups.values()];
}
