import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { marked } from "marked";
import { englishEdition, getNewsPosts, newsPath } from "../../lib/news";
import { SITE_URL } from "../../lib/site";

// The news feed: English editions only, one item per post. The standards
// catalogue has its own feed at /feed.xml.
export const GET: APIRoute = async (context) => {
  const posts = await getNewsPosts();

  const items = posts.flatMap((post) => {
    const entry = englishEdition(post);
    if (!entry) return [];
    return [
      {
        title: entry.data.title,
        description: entry.data.description,
        pubDate: entry.data.date,
        link: newsPath(post),
        author: entry.data.author,
        content: marked.parse(entry.body ?? "", { async: false }) as string,
      },
    ];
  });

  return rss({
    title: "SinoCrypt — News",
    description:
      "News from SinoCrypt: what has been published, what changed in the catalogue, and how the documents are made.",
    site: context.site ?? SITE_URL,
    items,
    customData: "<language>en</language>",
  });
};
