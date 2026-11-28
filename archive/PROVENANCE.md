# Provenance

All files retrieved on 2026-11-28 (UTC) by `scripts/fetch.mjs` with the User-Agent `datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)`. No API key: the CSV is the public bulk download linked from Ember's data page. Publisher: Ember (Ember Energy Research CIC, an energy think tank registered in England and Wales). `sources.json` lists the same files with byte counts; the scheduled refresh rewrites it.

| File | URL | sha256 |
|---|---|---|
| `release_generation_yearly_global.csv` | https://files.ember-energy.org/public-downloads/generation/outputs/release_generation_yearly_global.csv (Last-Modified: Tue, 17 Nov 2026 18:34:40 GMT) | `43db1b75e3ae16eff5fc62a4bfa1f10876efa24af953e0069a939441ea95c616` |
| `ember-yearly-electricity-data.html` | https://ember-energy.org/data/yearly-electricity-data/ | `c1037df2d027ef3c7bf61b0bfe726f5a7b1ae742e2d47a4f2b86b06c558a1d28` |
| `ember-creative-commons.html` | https://ember-energy.org/creative-commons/ | `8ceac8fcd91dfa854246442a35e9c13c3940252f5074fb81c3f6af6d047501bb` |
| `ember_electricity_data_methodology.pdf` | https://files.ember-energy.org/public-downloads/ember_electricity_data_methodology.pdf (Last-Modified: Tue, 22 Sep 2026) | `67c5eaac3bfbeb7e67bb786f9ea9680f67f6f26e75318560562ee52d439de908` |

## What the CSV is

The data page (archived above) says "Last Updated: 17 Nov 2026" and links the CSV as "Yearly electricity data – Global (CSV)". It describes the dataset, quoted verbatim:

> This dataset contains yearly electricity generation, capacity, emissions, import and demand data for over 200 geographies. Data is collected from multi-country datasets (EIA, Eurostat, BP, UN) as well as national sources (e.g China data from the National Bureau of Statistics). Our yearly electricity data is kept up to date throughout the year and is regularly amended with the latest available data. The data is updated twice a month with an update in the first week of the month followed by a second update in the third week of the month.

The CSV has 104,169 rows: one per area, year and "Electricity source", with columns for generation (TWh), share of generation (%), capacity, emissions, year-on-year changes, the area type ("Country or economy" or "Region"), continent, Ember region and membership flags. This dataset keeps generation and share for the nine non-aggregate sources (Coal, Gas, Other fossil, Nuclear, Hydro, Wind, Solar, Bioenergy, Other renewables), Ember's Total generation, Demand and Net imports rows, and the shares of Ember's aggregate sources Fossil, Renewables, Wind and solar, and Clean. Capacity, emissions and year-on-year columns are left out to keep the tables focused; they remain in the archived CSV.

Checks made when building (2026-11-28):

- Area-years: 6,307; for every one, the nine sources sum to Ember's Total generation (within rounding).
- 209 countries or economies and 15 regions (Africa, ASEAN, Asia, AU, EU, Europe, G20, G7, Latin America and Caribbean, MENA, Middle East, North America, Oceania, OECD, World).
- Years: 22 countries from 1985, 30 more from 1990, most others from 2000 (Montenegro from 2005, South Sudan from 2012). 2024 has 194 countries, 2025 has 95; Ukraine ends in 2022.
- Where a source has no row for an area-year (mostly in 1985-1999, and other renewables or nuclear in some countries), the tables leave it empty rather than writing zero. Ember writes 0.0 for many sources a country does not use.
- Membership flags are identical in every year for each country, so they describe current membership (the United Kingdom is not flagged as an EU member in any year).

## Latest year and aggregates

From Ember's methodology PDF (archived above), quoted verbatim:

> For the most recent years, data is often not available. In these cases we use monthly data, which is reported on a shorter lag, to estimate the latest annual generation.

> Although our data covers the vast majority of the world’s electricity generation for 2024, data is not available for all countries. As such, regional and world figures for this year are estimated. Values for missing years for a given country are estimated based on historical trends of demand and generation from individual sources by country.

The PDF (last modified September 2026) still refers to 2024; in the November 2026 release the World and regional rows run to 2025 while only 95 countries do, so the 2025 aggregates include Ember's estimates for the other countries.

## Licence

From Ember's Creative Commons page, https://ember-energy.org/creative-commons/ (archived above), quoted verbatim:

> Ember content is released under a Creative Commons Attribution Licence (CC-BY-4.0) This means you’re free to share and adapt our work – as long as you credit us. If you would like to use our logo, we ask that you request permission.

The footer of every Ember page, including the data page, says: "All content is released under a Creative Commons Attribution Licence (CC-BY-4.0)." No Ember logo is used here. Credit: Ember, Yearly Electricity Data (retrieved 2026-11-28), CC BY 4.0. Ember's figures draw on EIA, Eurostat, the Energy Institute (formerly BP), the UN and national statistics; Ember publishes the compiled data under CC BY 4.0, and this dataset relies on that licence.
