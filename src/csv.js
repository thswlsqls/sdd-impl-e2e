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
