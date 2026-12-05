import type { Express } from "express";
import { createServer, type Server } from "http";
import { fetchForecastPosts } from "./forecast";
import { handleChat } from "./chat";
import { handleContact } from "./contact";

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/chat", (req, res) => {
    handleChat(req, res).catch((error) => {
      console.error("chat route failed:", error);
      if (!res.headersSent) res.status(500).json({ error: "internal" });
    });
  });

  app.post("/api/contact", (req, res) => {
    handleContact(req, res).catch(() => {
      if (!res.headersSent) res.status(500).json({ ok: false });
    });
  });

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
