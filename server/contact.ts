import type { IncomingMessage, ServerResponse } from "http";
import { rateLimited, readSession, writeSession } from "./session.js";

// Sends Kåre the visitor's name, e-mail and optional message through Resend.
// Nothing else from the conversation is sent, and none of it goes to Claude.

const TO = "core@dejliglama.dk";
const EMAIL_RE = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[a-z]{2,}$/i;

function reply(res: ServerResponse, status: number, body: Record<string, unknown>) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(body));
}

const oneLine = (s: unknown, max: number) =>
  typeof s === "string" ? s.replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max) : "";

export async function handleContact(req: IncomingMessage & { body?: unknown; method?: string }, res: ServerResponse) {
  if (req.method !== "POST") return reply(res, 405, { ok: false, error: "method" });
  if (rateLimited("contact", req, 3, 60 * 60 * 1000)) return reply(res, 429, { ok: false, error: "rate_limited" });

  const body = (req.body || {}) as Record<string, unknown>;
  // Honeypot: a field people never see. Pretend it went fine.
  if (oneLine(body.website, 200)) return reply(res, 200, { ok: true });

  const name = oneLine(body.name, 100);
  const email = oneLine(body.email, 200);
  const message =
    typeof body.message === "string" ? body.message.replace(/\r/g, "").trim().slice(0, 2000) : "";
  if (!name) return reply(res, 400, { ok: false, error: "name" });
  if (!EMAIL_RE.test(email)) return reply(res, 400, { ok: false, error: "email" });

  const session = readSession(req);
  if (session.c) return reply(res, 409, { ok: false, error: "already_sent" });

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (process.env.NODE_ENV === "production") return reply(res, 503, { ok: false, error: "not_configured" });
    console.log("[contact] dev mode, no RESEND_API_KEY: would send a message to Kåre now.");
    writeSession(req, res, { ...session, c: 1 });
    return reply(res, 200, { ok: true, dev: true });
  }

  const from = process.env.CONTACT_FROM || "DejligLama <lama@dejliglama.dk>";
  const text = [
    "Nogen vil gerne i kontakt via dejliglama.dk.",
    "",
    `Navn: ${name}`,
    `E-mail: ${email}`,
    "",
    message ? `Besked:\n${message}` : "(Ingen besked)",
    "",
    "Svar på denne mail for at skrive direkte til personen.",
  ].join("\n");

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [TO],
        reply_to: email,
        subject: `Kontakt fra dejliglama.dk: ${name}`,
        text,
      }),
    });
    if (!r.ok) {
      console.error("[contact] resend failed with status", r.status);
      return reply(res, 502, { ok: false, error: "send_failed" });
    }
  } catch {
    console.error("[contact] resend request failed");
    return reply(res, 502, { ok: false, error: "send_failed" });
  }

  writeSession(req, res, { ...session, c: 1 });
  return reply(res, 200, { ok: true });
}
