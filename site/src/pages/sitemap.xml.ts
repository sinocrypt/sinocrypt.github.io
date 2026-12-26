import type { APIRoute } from "astro";
import { standards } from "../lib/catalog";
import { formatNewsDate, getNewsPosts, newsPath } from "../lib/news";
import { absoluteUrl } from "../lib/site";
import { escapeXml } from "../lib/xml";

interface Entry {
  path: string;
  lastmod?: string;
}

export const GET: APIRoute = async () => {
  const posts = await getNewsPosts();

  const entries: Entry[] = [
    { path: "/" },
    { path: "/about/" },
    { path: "/governance/" },
    { path: "/standards/" },
    { path: "/news/" },
    { path: "/privacy/" },
    { path: "/terms/" },
    ...standards.map((s) => ({
      path: `/standards/${s.id}/`,
      lastmod: s["published-date"],
    })),
    ...posts.map((post) => ({ path: newsPath(post), lastmod: formatNewsDate(post.date) })),
  ];

  const urls = entries
    .map((e) => {
      const parts = [`<loc>${escapeXml(absoluteUrl(e.path))}</loc>`];
      if (e.lastmod) parts.push(`<lastmod>${escapeXml(e.lastmod)}</lastmod>`);
      return `  <url>${parts.join("")}</url>`;
    })
    .join("\n");

  const body =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    `${urls}\n` +
    `</urlset>\n`;

  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
