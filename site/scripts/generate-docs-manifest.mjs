import { readdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const docsDir = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "docs", "documents");
const out = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "data", "docs-manifest.json");

const manifest = {};
for (const id of readdirSync(docsDir)) {
  try {
    manifest[id] = readdirSync(join(docsDir, id)).filter((f) => f.endsWith(".html") && !f.includes("err"));
  } catch {}
}
writeFileSync(out, JSON.stringify(manifest, null, 2));
console.log(`docs manifest: ${Object.keys(manifest).length} standards`);
