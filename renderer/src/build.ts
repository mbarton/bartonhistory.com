import { buildBrowser } from '../scripts/build-browser.js';
import { buildSite } from './render/site-build.js';

await buildBrowser();
const report = buildSite();
const warnings = new Map<string, number>();
for (const diagnostic of report.diagnostics) {
  warnings.set(diagnostic.category, (warnings.get(diagnostic.category) ?? 0) + 1);
}

console.log(`Pages written: ${report.pages.length}`);
console.log(`Assets copied: ${report.assets}`);
console.log(`Static assets copied: ${report.staticAssets}`);
for (const [category, count] of [...warnings.entries()].sort(([left], [right]) => left.localeCompare(right))) {
  console.log(`Warnings ${category}: ${count}`);
}
if (report.failures.length > 0) {
  console.error(`Failures: ${report.failures.length}`);
  process.exitCode = 1;
}
console.log(`Report: ${report.reportPath}`);
