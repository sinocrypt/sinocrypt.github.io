import { readFileSync } from "node:fs";
import { load as yamlLoad } from "js-yaml";
import { marked } from "marked";
import { emitNewsml, loadMarkdownPosts, validateOutput } from "newsmlg2";

const cfg = yamlLoad(readFileSync("spoke.yaml", "utf8"));

// The news corpus is trilingual: one file per edition, named
// `YYYY-MM-DD-slug.<lang>.md`. The NewsML stream carries the English editions
// only. loadMarkdownPosts cannot filter by suffix, so its result is filtered
// and normalised here: the `.en` suffix comes off the slug, and the canonical
// is the real /news/<date-slug>/ page rather than the emitter's derived path.
const base = cfg.base.replace(/\/$/, "");
const posts = loadMarkdownPosts({ contentDir: cfg.contentDir, langFallback: "en" })
  .filter((post) => post.slug.endsWith(".en"))
  .map((post) => {
    const slug = post.slug.replace(/\.en$/, "");
    return {
      ...post,
      slug,
      lang: "en",
      canonical: `${base}/${cfg.postsPath}/${post.date}-${slug}/`,
    };
  });

const n = emitNewsml({
  spoke: {
    id: cfg.id,
    name: cfg.name,
    base: cfg.base,
    guidPrefix: cfg.guidPrefix,
    postsPath: cfg.postsPath,
  },
  posts,
  outDir: cfg.outDir,
  renderBody: (md) => marked.parse(md, { async: false }),
});

const errors = validateOutput(cfg.outDir, { guidPrefix: cfg.guidPrefix });
if (errors.length) {
  for (const e of errors) console.error(`newsml: ${e}`);
  process.exit(1);
}
console.log(`newsml: ${n} item(s) -> ${cfg.outDir}`);
