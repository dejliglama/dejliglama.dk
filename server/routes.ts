import type { Express } from "express";
import { createServer, type Server } from "http";
import { fetchForecastPosts } from "./forecast";

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/forecast", async (req, res) => {
    try {
      const posts = await fetchForecastPosts();
      res.json({ posts });
    } catch (error) {
      console.error("Error fetching RSS feed:", error);
      res.status(500).json({ error: "Failed to fetch forecast posts" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
