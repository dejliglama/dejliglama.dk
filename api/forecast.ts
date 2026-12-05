import type { VercelRequest, VercelResponse } from "@vercel/node";
import { fetchForecastPosts } from "../server/forecast.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const posts = await fetchForecastPosts();
    res.status(200).json({ posts });
  } catch (error) {
    console.error("Error fetching RSS feed:", error);
    res.status(500).json({ error: "Failed to fetch forecast posts" });
  }
}
