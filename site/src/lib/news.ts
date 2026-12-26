// The news corpus is multilingual: one file per language edition of a logical
// post, named `YYYY-MM-DD-slug.<lang>.md` (see src/content.config.ts). The
// edition is carried by the filename suffix, never by frontmatter, so the
// collection id is the whole stem and the post id is the stem minus the suffix.
import { getCollection, type CollectionEntry } from "astro:content";
import { SITE_URL } from "./site";

export const EDITIONS = ["en", "zh-Hans", "zh-Hant"] as const;
export type Edition = (typeof EDITIONS)[number];

export type NewsEntry = CollectionEntry<"news">;

const EDITION_SUFFIX = /\.(en|zh-Hans|zh-Hant)$/;

const isEdition = (value: string): value is Edition =>
  (EDITIONS as readonly string[]).includes(value);

/** `2026-12-26-introducing-sinocrypt.en` → `en` */
export function editionOf(id: string): Edition {
  const suffix = id.match(EDITION_SUFFIX)?.[1];
  return suffix && isEdition(suffix) ? suffix : "en";
}

/** `2026-12-26-introducing-sinocrypt.en` → `2026-12-26-introducing-sinocrypt` */
export function postIdOf(id: string): string {
  return id.replace(EDITION_SUFFIX, "");
}

export interface NewsPost {
  /** date-slug, shared by every edition of the post */
  id: string;
  date: Date;
  editions: Partial<Record<Edition, NewsEntry>>;
}

export const englishEdition = (post: NewsPost): NewsEntry | undefined => post.editions.en;

/** Newest first; posts without an English edition still appear. */
export async function getNewsPosts(): Promise<NewsPost[]> {
  const entries = await getCollection("news");
  const byId = new Map<string, NewsPost>();
  for (const entry of entries) {
    const id = postIdOf(entry.id);
    const edition = editionOf(entry.id);
    const post = byId.get(id) ?? { id, date: entry.data.date, editions: {} };
    post.editions[edition] = entry;
    // The editions of one post share a date; keep the earliest if they drift.
    if (entry.data.date < post.date) post.date = entry.data.date;
    byId.set(id, post);
  }
  return [...byId.values()].sort(
    (a, b) => b.date.getTime() - a.date.getTime() || a.id.localeCompare(b.id),
  );
}

export const newsPath = (post: NewsPost): string => `/news/${post.id}/`;

export const newsUrl = (post: NewsPost): string => `${SITE_URL}${newsPath(post)}`;

export const formatNewsDate = (date: Date): string => date.toISOString().slice(0, 10);
