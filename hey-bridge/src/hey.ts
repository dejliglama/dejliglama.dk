import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { config } from "./config.js";

const run = promisify(execFile);

export class HeyError extends Error {
  constructor(
    message: string,
    readonly stderr: string,
    readonly exitCode: number | null,
  ) {
    super(message);
    this.name = "HeyError";
  }
}

/**
 * Values that reach the CLI as positional arguments. Nothing is passed through
 * a shell, so quoting is not a concern, but a value starting with "-" would be
 * read as a flag - reject those rather than let a URL choose CLI options.
 */
function assertSafeArg(label: string, value: string): string {
  if (!/^[A-Za-z0-9][A-Za-z0-9._@-]*$/.test(value)) {
    throw new HeyError(`Invalid ${label}: ${value}`, "", null);
  }
  return value;
}

async function runHey(args: string[]): Promise<string> {
  if (config.debug) console.error(`[hey] ${config.heyBin} ${args.join(" ")}`);

  try {
    const { stdout } = await run(config.heyBin, args, {
      timeout: 60_000,
      maxBuffer: 32 * 1024 * 1024,
      encoding: "utf8",
    });
    return stdout;
  } catch (error) {
    const err = error as NodeJS.ErrnoException & {
      stderr?: string;
      code?: number | string;
    };

    if (err.code === "ENOENT") {
      throw new HeyError(
        `The "${config.heyBin}" CLI was not found on PATH. Install it from https://hey.com/agents/ and run "hey" once to sign in.`,
        "",
        null,
      );
    }

    const stderr = (err.stderr ?? "").trim();
    throw new HeyError(
      stderr || err.message || "hey CLI failed",
      stderr,
      typeof err.code === "number" ? err.code : null,
    );
  }
}

async function runHeyJson<T = unknown>(args: string[]): Promise<T> {
  const stdout = await runHey([...args, "--json"]);
  const trimmed = stdout.trim();
  if (!trimmed) return [] as T;

  try {
    return JSON.parse(trimmed) as T;
  } catch {
    throw new HeyError(
      `Could not parse JSON from: hey ${args.join(" ")}`,
      trimmed.slice(0, 2000),
      null,
    );
  }
}

/**
 * The CLI's JSON is versioned independently of this bridge, so pull the list
 * out by shape rather than by a key name we would have to keep in sync.
 */
function pickList(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === "object") {
    for (const value of Object.values(payload as Record<string, unknown>)) {
      if (Array.isArray(value)) return value;
    }
  }
  return [];
}

function pickString(source: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    const value = source[key];
    if (typeof value === "string" && value) return value;
    if (typeof value === "number") return String(value);
  }
  return "";
}

export interface Box {
  id: string;
  name: string;
}

export interface ThreadSummary {
  id: string;
  topicId: string;
  subject: string;
  from: string;
  preview: string;
  date: string;
  unread: boolean;
}

function toThreadSummary(item: unknown): ThreadSummary {
  const row = (item ?? {}) as Record<string, unknown>;
  return {
    id: pickString(row, ["id", "topic_id", "topicId"]),
    topicId: pickString(row, ["topic_id", "topicId", "id"]),
    subject: pickString(row, ["subject", "title", "name"]) || "(no subject)",
    from: pickString(row, ["from", "sender", "author", "creator"]),
    preview: pickString(row, ["preview", "snippet", "summary", "excerpt"]),
    date: pickString(row, ["date", "updated_at", "created_at", "last_active_at"]),
    unread: row.unread === true || row.is_unread === true,
  };
}

export async function listBoxes(): Promise<Box[]> {
  const payload = await runHeyJson(["box", "list"]);
  return pickList(payload).map((item) => {
    const row = (item ?? {}) as Record<string, unknown>;
    return {
      id: pickString(row, ["id", "name"]),
      name: pickString(row, ["name", "title", "id"]),
    };
  });
}

export async function viewBox(
  box: string,
  page?: string,
): Promise<{ threads: ThreadSummary[]; nextPage: string | null }> {
  const args = ["box", "view", assertSafeArg("box", box)];
  if (page) args.push("--page", assertSafeArg("page", page));

  const payload = await runHeyJson<Record<string, unknown>>(args);
  const nextPage =
    payload && typeof payload === "object"
      ? pickString(payload as Record<string, unknown>, ["next_page", "nextPage"])
      : "";

  return {
    threads: pickList(payload).map(toThreadSummary),
    nextPage: nextPage || null,
  };
}

/** Threads are read as Markdown - it is what the model reads best. */
export async function readThread(id: string): Promise<string> {
  return runHey([
    "thread",
    "read",
    assertSafeArg("thread id", id),
    "--markdown",
    "--allow-partial",
  ]);
}

export interface SearchParams {
  query?: string;
  from?: string;
  to?: string;
  subject?: string;
  date?: string;
}

export async function search(params: SearchParams): Promise<ThreadSummary[]> {
  const args = ["search"];
  if (params.query) args.push(params.query);
  if (params.from) args.push("--from", params.from);
  if (params.to) args.push("--to", params.to);
  if (params.subject) args.push("--subject", params.subject);
  if (params.date) args.push("--date", assertSafeArg("date filter", params.date));

  if (args.length === 1) {
    throw new HeyError("A search needs a query or at least one filter.", "", null);
  }

  return pickList(await runHeyJson(args)).map(toThreadSummary);
}

export interface WriteResult {
  delivered: boolean;
  output: string;
}

/**
 * `send` is honoured only when the bridge was started with sending enabled.
 * Everything else lands in HEY as a draft for you to review and send yourself.
 */
export async function replyToThread(
  id: string,
  body: string,
  send: boolean,
): Promise<WriteResult> {
  const deliver = send && config.allowSend;
  const args = ["reply", assertSafeArg("thread id", id), "-m", body];
  if (!deliver) args.push("--draft");

  return { delivered: deliver, output: (await runHey(args)).trim() };
}

export interface ComposeParams {
  to: string;
  cc?: string;
  bcc?: string;
  subject: string;
  body: string;
  send: boolean;
}

export async function compose(params: ComposeParams): Promise<WriteResult> {
  const deliver = params.send && config.allowSend;
  const args = ["compose", "--to", params.to, "--subject", params.subject, "-m", params.body];
  if (params.cc) args.push("--cc", params.cc);
  if (params.bcc) args.push("--bcc", params.bcc);
  if (!deliver) args.push("--draft");

  return { delivered: deliver, output: (await runHey(args)).trim() };
}

export async function identity(): Promise<unknown> {
  return runHeyJson(["identity"]).catch(() => null);
}

export async function version(): Promise<string> {
  return (await runHey(["--version"])).trim();
}
