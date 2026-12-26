import { existsSync, readdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const docsDir = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "standards");
const out = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "data", "docs-manifest.json");

// public/standards is staged from sinocrypt/docs at build time (git-ignored).
// Without it — a local build, say — every standard simply renders as pending.
const manifest = {};
if (existsSync(docsDir)) {
  for (const id of readdirSync(docsDir)) {
    try {
      manifest[id] = readdirSync(join(docsDir, id)).filter((f) => f.endsWith(".html") && !f.includes("err"));
    } catch {}
  }
}
writeFileSync(out, JSON.stringify(manifest, null, 2));
console.log(`docs manifest: ${Object.keys(manifest).length} standards`);
