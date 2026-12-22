// Duration helpers. All durations are integer milliseconds.
const UNITS = [
  ["w", 604800000],
  ["d", 86400000],
  ["h", 3600000],
  ["m", 60000],
  ["s", 1000],
  ["ms", 1],
];
const MULT = Object.fromEntries(UNITS.map(([u, m]) => [u, m]));
const RANK = Object.fromEntries(UNITS.map(([u], i) => [u, i]));

function bad(text, pos) {
  return new SyntaxError(`invalid duration "${text}" at position ${pos}`);
}

function checkString(text) {
  if (typeof text !== "string") throw new TypeError("duration must be a string");
}

export function parseDuration(text) {
  checkString(text);
  const neg = text.startsWith("-");
  const re = /\s*(\d+(?:\.\d+)?)(ms|w|d|h|m|s)/y;
  let pos = neg ? 1 : 0;
  let total = 0;
  let prev = { rank: -1, decimal: false };
  for (;;) {
    re.lastIndex = pos;
    const m = re.exec(text);
    if (!m) break;
    const rank = RANK[m[2]];
    if (rank <= prev.rank || prev.decimal) throw bad(text, pos + m[0].search(/\S/));
    total += Math.round(Number(m[1]) * MULT[m[2]]);
    prev = { rank, decimal: m[1].includes(".") };
    pos = re.lastIndex;
  }
  if (prev.rank < 0 || text.slice(pos).trim() !== "") throw bad(text, pos);
  return neg ? -total : total;
}

export function parseIsoDuration(text) {
  checkString(text);
  const re = /(T)|(\d+(?:\.\d+)?)([WDHMS])/y;
  const mult = { W: MULT.w, D: MULT.d, H: MULT.h, M: MULT.m, S: MULT.s };
  const order = "WDHMS";
  if (!text.startsWith("P")) throw bad(text, 0);
  let pos = 1;
  let total = 0;
  let rank = -1;
  let time = false;
  let parts = 0;
  while (pos < text.length) {
    re.lastIndex = pos;
    const m = re.exec(text);
    if (!m) throw bad(text, pos);
    if (m[1]) {
      if (time) throw bad(text, pos);
      time = true;
      parts = 0;
    } else {
      const r = order.indexOf(m[3]);
      if (r <= rank || r >= 2 !== time || (m[2].includes(".") && m[3] !== "S")) {
        throw bad(text, pos);
      }
      rank = r;
      parts++;
      total += Math.round(Number(m[2]) * mult[m[3]]);
    }
    pos = re.lastIndex;
  }
  if (parts === 0) throw bad(text, pos);
  return total;
}

function toMs(value) {
  return typeof value === "string" ? parseDuration(value) : value;
}

export function sumDurations(list) {
  return list.reduce((acc, v) => acc + toMs(v), 0);
}

export function compareDurations(a, b) {
  const x = toMs(a);
  const y = toMs(b);
  return x < y ? -1 : x > y ? 1 : 0;
}
