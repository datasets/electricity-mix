# Fact check: electricity-mix

Claim (README "What stands out"): Solar generated 2,874 TWh of the world's electricity in 2025, 9.0% of the total and more than nuclear (2,805 TWh) for the first time in Ember's World series (from 2000). In 2015 solar generated 256 TWh; 2025 is 11.2 times as much. In 2025 world generation grew by 864 TWh and wind plus solar grew by 867 TWh; fossil generation (coal + gas + other fossil) fell by 50 TWh (0.3%) and supplied 57.5% of world electricity.

Recompute (run in the dataset root; `data/summary.csv` has no quoted fields, so splitting on commas is safe: `grep -c '"' data/summary.csv` gives 0):

```sh
node -e 'const L=require("fs").readFileSync("data/summary.csv","utf8").trim().split("\n");const h=L[0].split(",");const R=L.slice(1).filter(l=>l.startsWith("World,")).map(l=>Object.fromEntries(l.split(",").map((v,i)=>[h[i],v])));const W=y=>R.find(r=>r.year==y);const n=(y,k)=>+W(y)[k];const fos=y=>n(y,"coal_twh")+n(y,"gas_twh")+n(y,"other_fossil_twh");const ws=y=>n(y,"wind_twh")+n(y,"solar_twh");console.log({worldYears:R[0].year+"-"+R.at(-1).year,solar2025:n(2025,"solar_twh"),nuclear2025:n(2025,"nuclear_twh"),wind2025:n(2025,"wind_twh"),solarShare2025:n(2025,"solar_share_pct"),yearsSolarAboveNuclear:R.filter(r=>+r.solar_twh>+r.nuclear_twh).map(r=>r.year),solar2015:n(2015,"solar_twh"),solarX2015:(n(2025,"solar_twh")/n(2015,"solar_twh")).toFixed(1),totalGrowth2025:(n(2025,"total_generation_twh")-n(2024,"total_generation_twh")).toFixed(1),windSolarGrowth2025:(ws(2025)-ws(2024)).toFixed(1),fossilChange2025:(fos(2025)-fos(2024)).toFixed(1),fossilChangePct:(100*(fos(2025)/fos(2024)-1)).toFixed(2),fossilShare2025:n(2025,"fossil_share_pct"),cleanShare2025:n(2025,"clean_share_pct"),rows:L.length-1})'
```

Output (Ember release of 17 November 2026):

```
{
  worldYears: '2000-2025',
  solar2025: 2874.245,
  nuclear2025: 2805.034,
  wind2025: 2703.986,
  solarShare2025: 8.986,
  yearsSolarAboveNuclear: [ '2025' ],
  solar2015: 256.124,
  solarX2015: '11.2',
  totalGrowth2025: '863.5',
  windSolarGrowth2025: '866.9',
  fossilChange2025: '-49.9',
  fossilChangePct: '-0.27',
  fossilShare2025: 57.517,
  cleanShare2025: 42.483,
  rows: 6307
}
```

Things to check:

- The World 2025 values against the archived Ember CSV (`archive/release_generation_yearly_global.csv`, rows `World,,2025,Region,Solar` and `...,Nuclear`) and, if you can, Ember's Electricity Data Explorer.
- "First time in the World series": `yearsSolarAboveNuclear` lists only 2025 across 2000-2025.
- World 2025 is partly estimated (95 countries have 2025 data; Ember estimates the rest for aggregates). The README says so; the methodology quote is in `archive/PROVENANCE.md`.
- Licence quote against https://ember-energy.org/creative-commons/.
- Row counts: generation 54,505; summary 6,307; areas 224 (209 countries, 15 regions).

These numbers will move when Ember revises 2025 in later releases; the refresh job will then change the CSV but not the README text, so re-run this command before reusing the fact.
