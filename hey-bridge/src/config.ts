import { randomBytes } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const CONFIG_DIR = join(homedir(), ".hey-bridge");
const TOKEN_FILE = join(CONFIG_DIR, "token");

/**
 * The pairing token the console sends as `Authorization: Bearer <token>`.
 *
 * Any page in any browser can attempt to reach a server on localhost, so the
 * bridge is only as private as this token. It is generated once and kept in
 * the user's home directory so the console stays paired across restarts.
 */
function resolveToken(): string {
  const fromEnv = process.env.HEY_BRIDGE_TOKEN?.trim();
  if (fromEnv) return fromEnv;

  try {
    const stored = readFileSync(TOKEN_FILE, "utf8").trim();
    if (stored) return stored;
  } catch {
    // No token stored yet - fall through and mint one.
  }

  const minted = randomBytes(24).toString("base64url");
  mkdirSync(CONFIG_DIR, { recursive: true, mode: 0o700 });
  writeFileSync(TOKEN_FILE, `${minted}\n`, { mode: 0o600 });
  return minted;
}

function resolveOrigins(): string[] {
  const extra = (process.env.HEY_BRIDGE_ORIGINS ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

  return [
    "https://hey.dejliglama.dk",
    "http://localhost:5000",
    "http://127.0.0.1:5000",
    ...extra,
  ];
}

function truthy(value: string | undefined): boolean {
  return value === "1" || value?.toLowerCase() === "true";
}

export const config = {
  port: Number(process.env.HEY_BRIDGE_PORT ?? 4317),
  host: process.env.HEY_BRIDGE_HOST ?? "127.0.0.1",
  token: resolveToken(),
  tokenFile: TOKEN_FILE,
  allowedOrigins: resolveOrigins(),
  heyBin: process.env.HEY_BIN ?? "hey",
  /**
   * Sending is opt-in. Without it every write becomes a HEY draft, so a bug or
   * a stray click can never deliver mail on your behalf.
   */
  allowSend: truthy(process.env.HEY_BRIDGE_ALLOW_SEND),
  debug: truthy(process.env.HEY_BRIDGE_DEBUG),
  model: process.env.HEY_BRIDGE_MODEL ?? "claude-opus-5",
  effort: process.env.HEY_BRIDGE_EFFORT ?? "medium",
  signature: process.env.HEY_BRIDGE_SIGNATURE ?? "Kåre",
  /** Serves the built SPA from dist/public when it exists. */
  uiRoot: process.env.HEY_BRIDGE_UI_ROOT ?? "",
};

export type BridgeConfig = typeof config;
