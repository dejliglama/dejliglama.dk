import { timingSafeEqual } from "node:crypto";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import express, { type NextFunction, type Request, type Response } from "express";
import { config } from "./config.js";
import { draftReply, hasCredentials } from "./draft.js";
import {
  HeyError,
  compose,
  identity,
  listBoxes,
  readThread,
  replyToThread,
  search,
  version,
  viewBox,
} from "./hey.js";

const here = dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(express.json({ limit: "2mb" }));
app.disable("x-powered-by");

/**
 * The console is served from another origin, and browsers treat a request from
 * a public page to 127.0.0.1 as a private-network request, so both the CORS
 * headers and the private-network opt-in have to be answered on the preflight.
 */
app.use((req: Request, res: Response, next: NextFunction) => {
  const origin = req.headers.origin;

  if (origin && config.allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
  }
  res.setHeader("Vary", "Origin");

  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");
    res.setHeader("Access-Control-Max-Age", "600");
    if (req.headers["access-control-request-private-network"] === "true") {
      res.setHeader("Access-Control-Allow-Private-Network", "true");
    }
    res.status(204).end();
    return;
  }

  next();
});

function tokenMatches(candidate: string): boolean {
  const a = Buffer.from(candidate);
  const b = Buffer.from(config.token);
  return a.length === b.length && timingSafeEqual(a, b);
}

function requireToken(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization ?? "";
  const presented = header.startsWith("Bearer ") ? header.slice(7).trim() : "";

  if (!presented || !tokenMatches(presented)) {
    res.status(401).json({ error: "Bad or missing bridge token." });
    return;
  }
  next();
}

/** Unauthenticated, so the console can tell "not running" from "wrong token". */
app.get("/v1/ping", (_req: Request, res: Response) => {
  res.json({ service: "hey-bridge", version: 1 });
});

const api = express.Router();
api.use(requireToken);

api.get("/status", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({
      hey: await version(),
      identity: await identity(),
      sendingEnabled: config.allowSend,
      model: config.model,
      effort: config.effort,
      claudeReady: hasCredentials(),
    });
  } catch (error) {
    next(error);
  }
});

api.get("/boxes", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ boxes: await listBoxes() });
  } catch (error) {
    next(error);
  }
});

api.get("/boxes/:box/threads", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = typeof req.query.page === "string" ? req.query.page : undefined;
    res.json(await viewBox(req.params.box, page));
  } catch (error) {
    next(error);
  }
});

api.get("/threads/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ id: req.params.id, markdown: await readThread(req.params.id) });
  } catch (error) {
    next(error);
  }
});

api.get("/search", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const str = (key: string) =>
      typeof req.query[key] === "string" ? (req.query[key] as string) : undefined;

    res.json({
      threads: await search({
        query: str("q"),
        from: str("from"),
        to: str("to"),
        subject: str("subject"),
        date: str("date"),
      }),
    });
  } catch (error) {
    next(error);
  }
});

api.post("/draft", async (req: Request, res: Response) => {
  const { threadId, instruction, tone } = req.body ?? {};

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  const send = (payload: unknown) => res.write(`data: ${JSON.stringify(payload)}\n\n`);

  try {
    if (typeof threadId !== "string" || !threadId) {
      throw new Error("threadId is required.");
    }

    const thread = await readThread(threadId);
    const draft = await draftReply({ thread, instruction, tone }, (chunk) =>
      send({ type: "chunk", text: chunk }),
    );

    send({ type: "done", text: draft });
  } catch (error) {
    send({ type: "error", message: (error as Error).message });
  } finally {
    res.end();
  }
});

api.post("/reply", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { threadId, body, send } = req.body ?? {};
    if (typeof threadId !== "string" || typeof body !== "string" || !body.trim()) {
      res.status(400).json({ error: "threadId and a non-empty body are required." });
      return;
    }
    res.json(await replyToThread(threadId, body, send === true));
  } catch (error) {
    next(error);
  }
});

api.post("/compose", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { to, cc, bcc, subject, body, send } = req.body ?? {};
    if (typeof to !== "string" || typeof subject !== "string" || typeof body !== "string") {
      res.status(400).json({ error: "to, subject and body are required." });
      return;
    }
    res.json(await compose({ to, cc, bcc, subject, body, send: send === true }));
  } catch (error) {
    next(error);
  }
});

app.use("/v1", api);

// Serving the built console locally sidesteps browsers that refuse to let an
// HTTPS page talk to 127.0.0.1 at all.
const uiRoot = config.uiRoot
  ? resolve(config.uiRoot)
  : join(here, "..", "..", "dist", "public");

if (existsSync(uiRoot)) {
  app.use(express.static(uiRoot));
  app.get("*", (_req: Request, res: Response) => {
    res.sendFile(join(uiRoot, "index.html"));
  });
}

app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
  if (error instanceof HeyError) {
    res.status(502).json({ error: error.message });
    return;
  }
  console.error(error);
  res.status(500).json({ error: error.message || "Bridge failure." });
});

app.listen(config.port, config.host, () => {
  const base = `http://${config.host}:${config.port}`;
  console.log(`\n  HEY bridge listening on ${base}`);
  console.log(`  Token: ${config.token}`);
  console.log(`  Stored in: ${config.tokenFile}`);
  console.log(
    `  Sending: ${config.allowSend ? "ENABLED" : "off - every reply becomes a HEY draft"}`,
  );
  if (existsSync(uiRoot)) console.log(`  Console also served at ${base}/hey`);
  console.log(`\n  Paste the token into the console to pair it.\n`);
});
