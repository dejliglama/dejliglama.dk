import Parser from "rss-parser";

export interface ForecastPost {
  title: string;
  link: string;
  pubDate: string;
  contentSnippet: string;
  content: string;
}

/** Every post the HEY World feed offers, newest first, as plain text. */
export async function fetchAllPosts(): Promise<{ title: string; link: string; date: string; text: string }[]> {
  const rssParser = new Parser();
  const feed = await rssParser.parseURL("https://world.hey.com/dejliglama/feed.atom");
  return feed.items
    .map((item) => ({
      title: item.title || "",
      link: item.link || "",
      date: item.isoDate || item.pubDate || "",
      text: (item.content || item.contentSnippet || "")
        .replace(/<(br|\/p|\/div|\/li|\/h\d)[^>]*>/gi, "\n")
        .replace(/<[^>]+>/g, "")
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/&quot;/g, '"')
        .replace(/&#39;|&apos;/g, "'")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/\n{3,}/g, "\n\n")
        .trim(),
    }))
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
}

export async function fetchForecastPosts(): Promise<ForecastPost[]> {
  const rssParser = new Parser();
  const feed = await rssParser.parseURL("https://world.hey.com/dejliglama/feed.atom");

  return feed.items.slice(0, 3).map((item) => ({
    title: item.title || "",
    link: item.link || "",
    pubDate: item.pubDate || item.isoDate || "",
    contentSnippet: item.contentSnippet || "",
    content: item.content || "",
  }));
}
