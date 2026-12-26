import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

// Each logical news post exists as one file per language edition, named
// `YYYY-MM-DD-slug.<lang>.md`. The collection id keeps the suffix so entries
// stay unique; src/lib/news.ts groups the editions back into logical posts.
const news = defineCollection({
  loader: glob({
    base: "./src/content/news",
    pattern: ["*.md"],
    generateId: ({ entry }) => entry.replace(/\.md$/, ""),
  }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    author: z.string().default("SinoCrypt"),
  }),
});

export const collections = { news };
