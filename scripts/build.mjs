// Build the tidy CSVs in data/ from Ember's yearly CSV in archive/.
//   node scripts/build.mjs        (no dependencies; Node 18+)
//
//   data/generation.csv  one row per area, year and source (9 sources): TWh and share
//   data/summary.csv     one row per area and year: totals, shares by source and
//                        group, and the largest source
//   data/areas.csv       one row per area: country or region, continent, groupings
//
// Values are Ember's as published (generation in TWh to 3 decimals, shares in %
// to 3 decimals); nothing is filled in or recalculated except largest_source.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "archive", "release_generation_yearly_global.csv");

// Ember source label -> our code, in display order.
const SOURCES = [
  ["Coal", "coal"], ["Gas", "gas"], ["Other fossil", "other_fossil"], ["Nuclear", "nuclear"],
  ["Hydro", "hydro"], ["Wind", "wind"], ["Solar", "solar"], ["Bioenergy", "bioenergy"],
  ["Other renewables", "other_renewables"],
];
const GROUPS = [["Fossil", "fossil"], ["Renewables", "renewables"], ["Wind and solar", "wind_and_solar"], ["Clean", "clean"]];
const AREA_TYPES = { "Country or economy": "country", "Region": "region" };

function parseCSV(text) {
  const rows = []; let row = []; let f = ""; let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; }
      else f += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(f); f = ""; }
    else if (c === "\n") { row.push(f.replace(/\r$/, "")); rows.push(row); row = []; f = ""; }
    else f += c;
  }
  if (f !== "" || row.length) { row.push(f); rows.push(row); }
  return rows;
}
const cell = (v) => (v == null ? "" : /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
const write = (file, header, rows) => {
  writeFileSync(join(ROOT, "data", file), [header, ...rows].map((r) => r.map(cell).join(",")).join("\n") + "\n");
  console.log(`data/${file}: ${rows.length} rows`);
};
const num = (v) => {
  if (v === "" || v == null) return "";
  if (!/^-?\d+(\.\d+)?$/.test(v)) throw new Error(`not a number: ${v}`);
  return v;
};
const bool = (v) => {
  if (v === "True") return "true";
  if (v === "False") return "false";
  if (v === "") return "";
  throw new Error(`not a boolean: ${v}`);
};

const [header, ...body] = parseCSV(readFileSync(SRC, "utf8").replace(/^﻿/, "")).filter((r) => r.length > 1);
const col = Object.fromEntries(header.map((h, i) => [h, i]));
for (const need of ["Area", "ISO 3 code", "Year", "Area type", "Electricity source", "Generation (TWh)", "Share of generation (%)", "Continent", "Ember region", "EU member", "OECD member", "G20 member", "G7 member", "ASEAN member"]) {
  if (!(need in col)) throw new Error(`column missing from Ember CSV: ${need}`);
}

// area -> year -> source label -> {twh, share}; area -> metadata (latest year wins).
const byArea = new Map();
const meta = new Map();
for (const r of body) {
  if (r.length !== header.length) throw new Error(`bad row length ${r.length}: ${r.join(",")}`);
  const g = (h) => r[col[h]];
  const area = g("Area"); const year = +g("Year");
  const type = AREA_TYPES[g("Area type")];
  if (!type) throw new Error(`unknown area type: ${g("Area type")}`);
  if (!byArea.has(area)) byArea.set(area, new Map());
  const years = byArea.get(area);
  if (!years.has(year)) years.set(year, new Map());
  const src = g("Electricity source");
  if (years.get(year).has(src)) throw new Error(`duplicate row: ${area} ${year} ${src}`);
  years.get(year).set(src, { twh: num(g("Generation (TWh)")), share: num(g("Share of generation (%)")) });
  const m = meta.get(area);
  if (!m || year >= m.year) {
    meta.set(area, {
      year, iso3: g("ISO 3 code"), type, continent: g("Continent"), region: g("Ember region"),
      eu: bool(g("EU member")), oecd: bool(g("OECD member")), g20: bool(g("G20 member")), g7: bool(g("G7 member")), asean: bool(g("ASEAN member")),
    });
  }
  if (m && m.type !== type) throw new Error(`area type changes for ${area}`);
}

// Order: countries A-Z, then regions with World last.
const areas = [...byArea.keys()].sort((a, b) => {
  const ta = meta.get(a).type, tb = meta.get(b).type;
  if (ta !== tb) return ta === "country" ? -1 : 1;
  if (a === "World" || b === "World") return a === "World" ? 1 : -1;
  return a.localeCompare(b, "en");
});

const gen = []; const sum = []; const ar = [];
for (const area of areas) {
  const m = meta.get(area);
  const years = [...byArea.get(area).keys()].sort((a, b) => a - b);
  // Ember's membership flags describe countries; on region rows they are not meaningful, so leave them empty.
  const flags = m.type === "country" ? [m.eu, m.oecd, m.g20, m.g7, m.asean] : ["", "", "", "", ""];
  ar.push([area, m.iso3, m.type, m.continent, m.region, ...flags, years[0], years.at(-1)]);
  for (const y of years) {
    const v = byArea.get(area).get(y);
    const id = [area, m.iso3, m.type, y];
    let best = null;
    for (const [label, code] of SOURCES) {
      const x = v.get(label);
      if (!x) continue;
      gen.push([...id, code, x.twh, x.share]);
      if (x.twh !== "" && (best === null || +x.twh > +best[1])) best = [code, x.twh];
    }
    const tot = v.get("Total generation");
    if (!tot) throw new Error(`no total generation: ${area} ${y}`);
    sum.push([
      ...id, tot.twh, v.get("Demand")?.twh ?? "", v.get("Net imports")?.twh ?? "",
      ...SOURCES.map(([l]) => v.get(l)?.twh ?? ""),
      ...SOURCES.map(([l]) => v.get(l)?.share ?? ""),
      ...GROUPS.map(([l]) => v.get(l)?.share ?? ""),
      best && +best[1] > 0 ? best[0] : "",
    ]);
  }
}

write("generation.csv", ["area", "iso3_code", "area_type", "year", "source", "generation_twh", "share_pct"], gen);
write("summary.csv", [
  "area", "iso3_code", "area_type", "year", "total_generation_twh", "demand_twh", "net_imports_twh",
  ...SOURCES.map(([, c]) => `${c}_twh`), ...SOURCES.map(([, c]) => `${c}_share_pct`), ...GROUPS.map(([, c]) => `${c}_share_pct`),
  "largest_source",
], sum);
write("areas.csv", ["area", "iso3_code", "area_type", "continent", "ember_region", "eu_member", "oecd_member", "g20_member", "g7_member", "asean_member", "first_year", "last_year"], ar);
