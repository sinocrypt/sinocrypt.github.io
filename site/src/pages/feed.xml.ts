import type { APIRoute } from "astro";
import { code, standards, type Standard } from "../lib/catalog";
import { absoluteUrl, SITE_URL } from "../lib/site";
import { escapeXml } from "../lib/xml";

const publishedAt = (s: Standard): Date => {
  const pd = s["published-date"];
  if (pd) {
    const d = new Date(`${pd}T00:00:00Z`);
    if (!Number.isNaN(d.getTime())) return d;
  }
  return new Date(Date.UTC(s.year, 0, 1));
};

export const GET: APIRoute = () => {
  const items = standards
    .map((s) => ({ s, date: publishedAt(s) }))
    .sort((a, b) => b.date.getTime() - a.date.getTime() || a.s.id.localeCompare(b.s.id));

  const itemXml = items
    .map(({ s, date }) => {
      const link = absoluteUrl(`/standards/${s.id}/`);
      const title = `${code(s)} — ${s["title-en"] ?? s["title-zh"] ?? s.id}`;
      const description =
        [s["title-zh"], s["title-en"]].filter(Boolean).join(" — ") +
        (s.placeholder ? " (text pending)" : "");
      return [
        "    <item>",
        `      <title>${escapeXml(title)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `      <description>${escapeXml(description)}</description>`,
        `      <category>${escapeXml(s.family)}</category>`,
        `      <pubDate>${escapeXml(date.toUTCString())}</pubDate>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  const channelTitle = "SinoCrypt — Chinese cryptography standards";
  const channelDescription =
    "Bilingual reference publications of Chinese commercial cryptography standards — SM2, SM3, SM4, SM9 and related GM/T standards.";
  const lastBuildDate = items.length > 0 ? `    <lastBuildDate>${escapeXml(items[0].date.toUTCString())}</lastBuildDate>\n` : "";

  const body =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n` +
    `  <channel>\n` +
    `    <title>${escapeXml(channelTitle)}</title>\n` +
    `    <link>${escapeXml(`${SITE_URL}/`)}</link>\n` +
    `    <description>${escapeXml(channelDescription)}</description>\n` +
    `    <language>en</language>\n` +
    `    <atom:link href="${escapeXml(`${SITE_URL}/feed.xml`)}" rel="self" type="application/rss+xml" />\n` +
    lastBuildDate +
    `${itemXml}\n` +
    `  </channel>\n` +
    `</rss>\n`;

  return new Response(body, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
};
