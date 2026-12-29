// Builds the static full-text content index for the Cmd/Ctrl+K search:
// extracts per-section text (heading + snippet + anchor) from the published
// document pages staged into site/public/standards (git-ignored, populated at
// build time by scripts/sync-docs.mjs) and writes site/public/search-content.json
// (also git-ignored; Astro copies public/ into dist/).
//
// Runs as part of `npm run build` (prebuild, after the docs manifest and the
// l10n bundles). To build it by hand against staged documents:
//   node scripts/build-content-index.mjs
//
// Deterministic and offline: standards follow the catalogue order, documents
// follow the zh/en order, and no timestamps or machine-dependent data enter
// the output.
//
// Only the displayed standards (GM/T + non-"related" GB/T, as in lib/catalog.ts
// and sync-docs.mjs) are indexed. Of each standard's editions, the single-
// language zh and en pages are indexed (the bilingual page repeats both and is
// skipped). A section is one h1–h6 heading plus the text up to the next
// heading; the anchor is the id of the <div>/<section> wrapper that carries the
// heading. Long section text is clipped at MAX_TEXT_BYTES to keep the payload
// under ~10 MB.

import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { load } from "js-yaml";

const siteRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const docsDir = join(siteRoot, "public", "standards");
const catalogPath = join(siteRoot, "src", "data", "catalog.yml");
const outPath = join(siteRoot, "public", "search-content.json");

const MAX_TEXT_BYTES = 500; // per section, UTF-8 bytes
const MAX_HEADING_BYTES = 120;
const MIN_SECTION_CHARS = 20; // skip heading-only stubs (e.g. an empty "Contents")

const catalog = load(readFileSync(catalogPath, "utf8"));
// Same displayed-standard filter as src/lib/catalog.ts and sync-docs.mjs.
const displayed = catalog.standards.filter(
  (s) => !s.id.includes("placeholder-") && (s.prefix === "GM/T" || s.family !== "related"),
);

const NAMED_ENTITIES = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
  mdash: "—", ndash: "–", hellip: "…", middot: "·", times: "×",
  ldquo: "“", rdquo: "”", lsquo: "‘", rsquo: "’", copy: "©",
};

function decodeEntities(text) {
  return text.replace(/&(#x[0-9a-fA-F]+|#[0-9]+|[a-zA-Z][a-zA-Z0-9]*);/g, (match, ent) => {
    if (ent[0] === "#") {
      const cp = ent[1] === "x" || ent[1] === "X"
        ? Number.parseInt(ent.slice(2), 16)
        : Number.parseInt(ent.slice(1), 10);
      try {
        return String.fromCodePoint(cp);
      } catch {
        return "";
      }
    }
    return NAMED_ENTITIES[ent] ?? match;
  });
}

// Block-level tags separate text; inline tags (spans, a, b, ...) are removed
// without leaving a gap, so captions like <span>5</span><span>.</span><span>4</span>
// stay "5.4".
const BLOCK_TAG_RE =
  /<\/?(?:p|div|li|tr|td|th|h[1-6]|br|section|dd|dt|ul|ol|table|figure|figcaption|pre|blockquote|hr|aside|article|header|footer|nav|main)\b[^>]*>/gi;

function htmlToText(html) {
  return decodeEntities(html.replace(BLOCK_TAG_RE, " ").replace(/<[^>]+>/g, ""))
    .replace(/\s+/g, " ")
    .trim();
}

function clipUtf8(str, maxBytes) {
  const buf = Buffer.from(str, "utf8");
  if (buf.length <= maxBytes) return str;
  let s = buf.subarray(0, maxBytes).toString("utf8").replace(/\uFFFD+$/, "");
  // Prefer a clean cut at whitespace or sentence punctuation near the cap.
  const boundary = /[\s。，、；：！？.,;:!?)\]}）】」』]/;
  for (let i = s.length - 1; i >= Math.max(0, s.length - 80); i--) {
    if (boundary.test(s[i])) {
      s = s.slice(0, i);
      break;
    }
  }
  return s.replace(/\s+$/, "");
}

// Main document content: the document shell's <main class="doc-content"> …
// </main>. Returns the body HTML, or the whole HTML when the shell differs.
function mainContent(html) {
  const open = /<main\b[^>]*\bclass="doc-content"[^>]*>/i.exec(html);
  if (!open) return html;
  const start = open.index + open[0].length;
  const end = html.indexOf("</main>", start);
  return end === -1 ? html.slice(start) : html.slice(start, end);
}

const BLOCK_RE = /<(script|style|svg|math|template|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi;
const HEADING_RE = /<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi;
const WRAPPER_ID_RE = /<(?:div|section)\b[^>]*\bid="([^"]+)"[^>]*>\s*$/i;

function extractSections(html) {
  const body = mainContent(html).replace(BLOCK_RE, " ");
  const headings = [...body.matchAll(HEADING_RE)];
  const sections = [];
  for (let i = 0; i < headings.length; i++) {
    const m = headings[i];
    const heading = htmlToText(m[2]);
    const start = m.index + m[0].length;
    const next = i + 1 < headings.length ? headings[i + 1].index : body.length;
    const text = htmlToText(body.slice(start, next));
    if (heading.length + text.length < MIN_SECTION_CHARS) continue;
    const before = body.slice(Math.max(0, m.index - 400), m.index);
    const id = WRAPPER_ID_RE.exec(before);
    const anchor = id ? decodeEntities(id[1]) : "";
    sections.push([anchor, clipUtf8(heading, MAX_HEADING_BYTES), clipUtf8(text, MAX_TEXT_BYTES)]);
  }
  return sections;
}

function indexStandard(s) {
  const dir = join(docsDir, s.id);
  if (!existsSync(dir)) return null;
  const files = readdirSync(dir).filter((f) => f.endsWith(".html") && !f.includes("err"));
  const docs = [];
  for (const lang of ["zh", "en"]) {
    const file = files.find((f) => f === `${s.id}-${lang}.html`) ??
      files.find((f) => f.endsWith(`-${lang}.html`));
    if (!file) continue;
    const sections = extractSections(readFileSync(join(dir, file), "utf8"));
    if (sections.length > 0) docs.push({ l: lang, f: file, s: sections });
  }
  if (docs.length === 0) return null;
  return {
    id: s.id,
    code: `${s.prefix} ${s.number}—${s.year}`,
    docs,
  };
}

const standards = [];
let sectionCount = 0;

if (existsSync(docsDir)) {
  for (const s of displayed) {
    const entry = indexStandard(s);
    if (!entry) continue;
    standards.push(entry);
    for (const d of entry.docs) sectionCount += d.s.length;
  }
} else {
  console.warn("content-index: public/standards not staged — writing an empty index");
}

const payload = { v: 1, standards };
const json = JSON.stringify(payload);
writeFileSync(outPath, json);
const kb = (Buffer.byteLength(json, "utf8") / 1024).toFixed(0);
console.log(`content index: ${standards.length} standards, ${sectionCount} sections, ${kb} KB`);
