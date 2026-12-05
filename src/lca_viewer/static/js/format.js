// SPDX-FileCopyrightText: 2026 Adrien Burg and LCA Explorer contributors
// SPDX-License-Identifier: AGPL-3.0-or-later
// Numbers, units, quantities and files: `fmt`, `fmtAmount`, `pct`, `unit`, `count`, `fmtBytes`, CSV and downloads.

export {
  count, download, downloadCsv, elapsed, fmt, fmtAmount, fmtAxis, fmtBytes, pct, plural, quantityLabel, truncate,
  quantityOf, unit, unitWithQuantity
};


// A number, "–" for none (null: the score of a process that is not calculable)
const none = (x) => x == null || Number.isNaN(x);
function fmt(x) {
  if (none(x)) return "–";
  if (x === 0) return "0";
  const a = Math.abs(x);
  return a >= 1e4 || a < 1e-3 ? x.toExponential(2) : x.toPrecision(3);
}
// An amount: three digits at most, so scientific notation below 0.01 and from 1000
function fmtAmount(x) {
  if (none(x)) return "–";
  if (x === 0) return "0";
  const a = Math.abs(x);
  return a >= 1e3 || a < 0.01 ? x.toExponential(2) : x.toPrecision(3);
}
// A tick of a chart axis, with the rule of the numbers of the tree: scientific from 10 000 and below 0.001
function fmtAxis(v) {
  if (v === 0) return "0";
  const a = Math.abs(v);
  if (a >= 1e4 || a < 1e-3) return v.toExponential(2).replace(/\.?0+e/, "e").replace("e+", "e");
  return String(Number(v.toPrecision(3)));
}
const pct = (x) => (none(x) ? "–" : `${(x * 100).toFixed(1)}%`);
const truncate = (s, n) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
const UNITS = {
  kilogram: "kg", "kilowatt hour": "kWh", megajoule: "MJ", "cubic meter": "m3", hectare: "ha",
  "ton kilometer": "tkm", "square meter": "m2", "square meter-year": "m2·a", "meter-year": "m·a",
  "cubic meter-year": "m3·a", "kilogram day": "kg·d", "person kilometer": "pkm", "vehicle kilometer": "vkm",
  "metric ton*km": "tkm", meter: "m", kilometer: "km", unit: "unit", hour: "h", litre: "l", "kilo becquerel": "kBq", "standard cubic meter": "Sm3",
};
const unit = (u) => UNITS[u] || (typeof u === "string" && UNITS[u.toLowerCase()]) || u;

// A CSV file: the ``comments`` first (# …), the ``header``, then the ``rows`` (a number as it is, a text quoted)
const csvQuote = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
function downloadCsv(filename, header, rows, comments = []) {
  const line = (cells) => cells.map((v) => (typeof v === "number" ? String(v) : csvQuote(v))).join(",");
  download(filename, [...comments.map((c) => `# ${c}`), line(header), ...rows.map(line)].join("\n"), "text/csv");
}

function download(filename, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  a.click();
  URL.revokeObjectURL(url);
}
const count = (n) => n.toLocaleString("en-US");
// ---------------------------------------------------------------- storage
const fmtBytes = (n) => (n >= 2 ** 30 ? `${(n / 2 ** 30).toFixed(1)} GB` : n >= 2 ** 20 ? `${Math.round(n / 2 ** 20)} MB` : n > 0 ? `${Math.max(1, Math.round(n / 2 ** 10))} kB` : "0");
const elapsed = (s) => (s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, "0")} s`);
const plural = (n, one, many = `${one}s`) => `${count(n)} ${n === 1 ? one : many}`;
// ---------------------------------------------------------------- coverage of the flows by a method
// What a unit of elementary flows measures: the headings of the lists by unit
const QUANTITIES = {
  kilogram: "Mass", "kilo becquerel": "Radioactivity", "square meter": "Area", "square meter-year": "Land occupation",
  "cubic meter": "Volume", "standard cubic meter": "Volume", "cubic meter-year": "Volume × time", litre: "Volume",
  megajoule: "Energy", "kilowatt hour": "Energy", hectare: "Area", meter: "Length", "meter-year": "Length × time",
  "kilogram day": "Mass × time", hour: "Time", unit: "Items", kilometer: "Length", "ton kilometer": "Transport",
  "metric ton*km": "Transport", "person kilometer": "Transport", "vehicle kilometer": "Transport", "kilometer-year": "Length × time",
  "guest night": "Items", eur2005: "Money",
};
// What a unit measures ("Mass"), by its Brightway name or its short form; "" when unknown
function quantityOf(u) {
  const text = String(u ?? "");
  return QUANTITIES[text.toLowerCase()] || QUANTITIES[Object.keys(UNITS).find((k) => UNITS[k] === text)] || "";
}
// A unit with what it measures, for the Information panel ("kg · mass", "m2·a · land occupation"): by its Brightway name
// (kilogram) or its short form (kg)
function unitWithQuantity(u) {
  if (!u) return "–";
  const full = QUANTITIES[u.toLowerCase()] ? u.toLowerCase() : Object.keys(UNITS).find((k) => UNITS[k] === u);
  const q = full && QUANTITIES[full];
  return q ? `${unit(u)} · ${q.toLowerCase()}` : unit(u);
}
const quantityLabel = (u) => {
  if (!u) return "No unit";
  const q = QUANTITIES[u.toLowerCase()];
  return q ? `${q} (${unit(u)})` : unit(u);
};
