// Syncs the hub's published document copies from the sinocrypt/docs build
// artifact (gh-pages artifact.tar) and catalog.
//
// usage: node site/scripts/sync-docs.mjs <catalog.yml> <artifact-dir>
//
// Displays only GM/T standards and the GB/T standards related to the SM
// algorithm families (family !== "related"), matching src/lib/catalog.ts.

import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { load } from "js-yaml";

const [catalogPath, artifactDir] = process.argv.slice(2);
if (!catalogPath || !artifactDir) {
  console.error("usage: sync-docs.mjs <catalog.yml> <artifact-dir>");
  process.exit(1);
}

const siteRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const docsDir = join(siteRoot, "public", "standards");
const catalogOut = join(siteRoot, "src", "data", "catalog.yml");

const catalogText = readFileSync(catalogPath, "utf8");
const catalog = load(catalogText);
const displayed = catalog.standards.filter(
  (s) => !s.id.includes("placeholder-") && (s.prefix === "GM/T" || s.family !== "related"),
);

let synced = 0;
let removed = 0;

for (const s of displayed) {
  const srcDir = join(artifactDir, "documents", s.id);
  if (!existsSync(srcDir)) continue;
  const srcFiles = readdirSync(srcDir).filter((f) => f.endsWith(".html"));
  if (srcFiles.length === 0) continue;
  const destDir = join(docsDir, s.id);
  mkdirSync(destDir, { recursive: true });
  for (const f of srcFiles) copyFileSync(join(srcDir, f), join(destDir, f));
  for (const f of readdirSync(destDir)) {
    if (f.endsWith(".html") && !srcFiles.includes(f)) {
      rmSync(join(destDir, f));
      removed++;
    }
  }
  synced++;
}

writeFileSync(catalogOut, catalogText);
console.log(`sync-docs: ${synced} standards synced, ${removed} stale files removed`);
