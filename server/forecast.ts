import Parser from "rss-parser";

export interface ForecastPost {
  title: string;
  link: string;
  pubDate: string;
  contentSnippet: string;
  content: string;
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
