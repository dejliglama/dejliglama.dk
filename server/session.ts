import { createHash, createHmac, timingSafeEqual } from "crypto";
import type { IncomingMessage, ServerResponse } from "http";

// A small signed cookie that remembers, per visitor session, how many answers
// the bot has given (Opus for the first five, Haiku after) and whether a
// contact message has already been sent. It holds no personal data.

export interface ChatSession {
  n: number; // answers given in this session
  c: 0 | 1; // a contact message has been sent
  t: number; // created, ms since epoch
}

const COOKIE = "dl_s";
const MAX_AGE_S = 6 * 60 * 60;

function secret(): string | null {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  // Fall back to a key derived from the Anthropic key, so the site needs no
  // extra variable. It never leaves the server.
  if (process.env.ANTHROPIC_API_KEY) {
    return createHash("sha256").update("dejliglama-session:" + process.env.ANTHROPIC_API_KEY).digest("hex");
  }
  if (process.env.NODE_ENV !== "production") return "dev-only-session-secret";
  return null;
}

function sign(payload: string, key: string): string {
  return createHmac("sha256", key).update(payload).digest("base64url");
}

function readCookie(req: IncomingMessage, name: string): string | null {
  const raw = req.headers.cookie;
  if (!raw) return null;
  for (const part of raw.split(";")) {
    const i = part.indexOf("=");
    if (i < 0) continue;
    if (part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return null;
}

export function readSession(req: IncomingMessage): ChatSession {
  const fresh: ChatSession = { n: 0, c: 0, t: Date.now() };
  const key = secret();
  const value = readCookie(req, COOKIE);
  if (!key || !value) return fresh;
  const dot = value.lastIndexOf(".");
  if (dot < 0) return fresh;
  const payload = value.slice(0, dot);
  const mac = Buffer.from(value.slice(dot + 1));
  const expected = Buffer.from(sign(payload, key));
  if (mac.length !== expected.length || !timingSafeEqual(mac, expected)) return fresh;
  try {
    const s = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (typeof s.n !== "number" || typeof s.t !== "number") return fresh;
    if (Date.now() - s.t > MAX_AGE_S * 1000) return fresh;
    return { n: Math.max(0, Math.floor(s.n)), c: s.c ? 1 : 0, t: s.t };
  } catch {
    return fresh;
  }
}

export function writeSession(req: IncomingMessage, res: ServerResponse, s: ChatSession): void {
  const key = secret();
  if (!key) return;
  const payload = Buffer.from(JSON.stringify(s)).toString("base64url");
  const value = `${payload}.${sign(payload, key)}`;
  const secure = process.env.NODE_ENV === "production" || req.headers["x-forwarded-proto"] === "https";
  res.setHeader(
    "Set-Cookie",
    `${COOKIE}=${value}; Path=/api; Max-Age=${MAX_AGE_S}; HttpOnly; SameSite=Lax${secure ? "; Secure" : ""}`,
  );
}

// Best-effort, per-instance limiter. The real guards are a spend limit in the
// Anthropic Console and a rate-limit rule in the Vercel Firewall.
const hits = new Map<string, number[]>();

export function clientIp(req: IncomingMessage): string {
  const fwd = req.headers["x-forwarded-for"];
  const first = Array.isArray(fwd) ? fwd[0] : fwd;
  return (first ? first.split(",")[0].trim() : req.socket.remoteAddress) || "unknown";
}

export function rateLimited(bucket: string, req: IncomingMessage, max: number, windowMs: number): boolean {
  const key = bucket + ":" + clientIp(req);
  const now = Date.now();
  const list = (hits.get(key) || []).filter((ts) => now - ts < windowMs);
  if (list.length >= max) {
    hits.set(key, list);
    return true;
  }
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) hits.clear();
  return false;
}
