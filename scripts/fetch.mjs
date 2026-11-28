// Download Ember's Yearly Electricity Data (global CSV) and the pages that
// document it into archive/, unchanged.
//   node scripts/fetch.mjs        (no dependencies; Node 18+)
//
//   release_generation_yearly_global.csv  the bulk download linked as
//       "Yearly electricity data - Global (CSV)" on
//       https://ember-energy.org/data/yearly-electricity-data/ (no key needed)
//   ember-yearly-electricity-data.html   that data page (update schedule, format notes)
//   ember-creative-commons.html          Ember's licence page (CC BY 4.0)
//   ember_electricity_data_methodology.pdf  Ember's methodology
//
// Ember updates the yearly data twice a month (first and third week). Then
// writes archive/sources.json (URL, bytes, sha256, Last-Modified, retrieval date)
// and leaves the build to scripts/build.mjs. Requests carry an identified
// User-Agent with a project contact; no personal details are sent.

import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ARCHIVE = join(dirname(fileURLToPath(import.meta.url)), "..", "archive");
const UA = "datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)";
export const CSV_NAME = "release_generation_yearly_global.csv";
const FILES = [
  { name: CSV_NAME, url: "https://files.ember-energy.org/public-downloads/generation/outputs/release_generation_yearly_global.csv" },
  { name: "ember-yearly-electricity-data.html", url: "https://ember-energy.org/data/yearly-electricity-data/" },
  { name: "ember-creative-commons.html", url: "https://ember-energy.org/creative-commons/" },
  { name: "ember_electricity_data_methodology.pdf", url: "https://files.ember-energy.org/public-downloads/ember_electricity_data_methodology.pdf" },
];
const HEADER_START = "Area,ISO 3 code,Year,Area type,Electricity source,Is aggregated source,Generation (TWh)";

const SOURCES = join(ARCHIVE, "sources.json");
const previous = existsSync(SOURCES) ? JSON.parse(readFileSync(SOURCES, "utf8")).files : [];
const out = { retrieved: new Date().toISOString().slice(0, 10), files: [] };
for (const { name, url } of FILES) {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) {
    // Only the CSV is required. Ember's web pages refuse some hosts (403 from
    // GitHub Actions), so keep the archived copy of a page and its old record.
    if (name === CSV_NAME) throw new Error(`${name}: HTTP ${res.status}`);
    const old = previous.find((f) => f.name === name);
    if (old) out.files.push(old);
    console.warn(`${name}: HTTP ${res.status}, keeping the archived copy`);
    continue;
  }
  const buf = Buffer.from(await res.arrayBuffer());
  if (name === CSV_NAME) {
    // Fail before writing if Ember changed the format or served an error page.
    const head = buf.subarray(0, 400).toString("utf8").replace(/^﻿/, "");
    if (!head.startsWith(HEADER_START)) throw new Error(`${name}: unexpected header: ${head.split("\n")[0]}`);
    if (buf.length < 5_000_000) throw new Error(`${name}: only ${buf.length} bytes`);
  }
  writeFileSync(join(ARCHIVE, name), buf);
  const sha256 = createHash("sha256").update(buf).digest("hex");
  out.files.push({ name, url, bytes: buf.length, sha256, lastModified: res.headers.get("last-modified") });
  console.log(`${name}  ${buf.length} bytes  sha256 ${sha256}  last-modified ${res.headers.get("last-modified")}`);
}
writeFileSync(SOURCES, JSON.stringify(out, null, 2) + "\n");
