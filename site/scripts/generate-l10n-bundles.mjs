import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { Bundle } from "rhoella";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const locales = ["en", "zh-Hans", "zh-Hant"];
const bundles = {};

for (const locale of locales) {
  const source = readFileSync(join(root, "locales", `${locale}.ftl`), "utf8");
  const bundle = new Bundle({ locale });
  bundle.addResource(source);
  const messages = {};
  for (const m of source.matchAll(/^([A-Za-z0-9-]+) = /gm)) {
    messages[m[1]] = bundle.format(m[1]) ?? m[1];
  }
  bundles[locale] = messages;
}

writeFileSync(join(root, "src", "data", "l10n-bundles.json"), JSON.stringify(bundles));
console.log(`l10n bundles: ${locales.join(", ")} (${Object.keys(bundles.en).length} messages)`);
