/**
 * Client for the local hey-bridge.
 *
 * The console is a static page; the bridge is a server on the user's own
 * machine. Everything mail-related happens over this connection, so the bridge
 * URL and pairing token live in localStorage and never leave the browser.
 */

const URL_KEY = "hey-bridge:url";
const TOKEN_KEY = "hey-bridge:token";

export const DEFAULT_BRIDGE_URL = "http://127.0.0.1:4317";

function read(key: string, fallback = ""): string {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: string): void {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {
    // Private browsing, or site data blocked. The session still works.
  }
}

export function getBridgeUrl(): string {
  return read(URL_KEY, DEFAULT_BRIDGE_URL).replace(/\/+$/, "");
}

export function getBridgeToken(): string {
  return read(TOKEN_KEY);
}

export function saveBridge(url: string, token: string): void {
  write(URL_KEY, url.trim().replace(/\/+$/, ""));
  write(TOKEN_KEY, token.trim());
}

export function forgetBridge(): void {
  write(TOKEN_KEY, "");
}

export class BridgeError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "BridgeError";
  }
}

export const BRIDGE_OFFLINE = 0;
export const BRIDGE_UNPAIRED = 401;

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getBridgeToken();
  let response: Response;

  try {
    response = await fetch(`${getBridgeUrl()}${path}`, {
      ...init,
      headers: {
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init.headers,
      },
    });
  } catch {
    throw new BridgeError(
      "Cannot reach the bridge. Start it with `npm start` in hey-bridge.",
      BRIDGE_OFFLINE,
    );
  }

  if (!response.ok) {
    const message = await response
      .json()
      .then((body: { error?: string }) => body.error)
      .catch(() => null);
    throw new BridgeError(message ?? `Bridge returned ${response.status}.`, response.status);
  }

  return (await response.json()) as T;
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

export interface BridgeStatus {
  hey: string;
  identity: unknown;
  sendingEnabled: boolean;
  model: string;
  effort: string;
  claudeReady: boolean;
}

export interface WriteResult {
  delivered: boolean;
  output: string;
}

export const bridge = {
  ping: () => request<{ service: string }>("/v1/ping"),
  status: () => request<BridgeStatus>("/v1/status"),
  boxes: () => request<{ boxes: Box[] }>("/v1/boxes"),

  threads: (box: string, page?: string) =>
    request<{ threads: ThreadSummary[]; nextPage: string | null }>(
      `/v1/boxes/${encodeURIComponent(box)}/threads${page ? `?page=${encodeURIComponent(page)}` : ""}`,
    ),

  thread: (id: string) =>
    request<{ id: string; markdown: string }>(`/v1/threads/${encodeURIComponent(id)}`),

  search: (query: string) =>
    request<{ threads: ThreadSummary[] }>(`/v1/search?q=${encodeURIComponent(query)}`),

  reply: (threadId: string, body: string, send: boolean) =>
    request<WriteResult>("/v1/reply", {
      method: "POST",
      body: JSON.stringify({ threadId, body, send }),
    }),

  compose: (params: {
    to: string;
    cc?: string;
    subject: string;
    body: string;
    send: boolean;
  }) =>
    request<WriteResult>("/v1/compose", {
      method: "POST",
      body: JSON.stringify(params),
    }),
};

export interface DraftRequest {
  threadId: string;
  instruction?: string;
  tone?: string;
}

/**
 * Streams a draft, calling `onChunk` as the model writes. Resolves with the
 * finished text.
 */
export async function streamDraft(
  params: DraftRequest,
  onChunk: (text: string) => void,
  signal?: AbortSignal,
): Promise<string> {
  const response = await fetch(`${getBridgeUrl()}/v1/draft`, {
    method: "POST",
    signal,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getBridgeToken()}`,
    },
    body: JSON.stringify(params),
  }).catch(() => {
    throw new BridgeError("Cannot reach the bridge.", BRIDGE_OFFLINE);
  });

  if (!response.ok || !response.body) {
    throw new BridgeError(`Bridge returned ${response.status}.`, response.status);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let final = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const frames = buffer.split("\n\n");
    buffer = frames.pop() ?? "";

    for (const frame of frames) {
      const line = frame.split("\n").find((part) => part.startsWith("data: "));
      if (!line) continue;

      const event = JSON.parse(line.slice(6)) as
        | { type: "chunk"; text: string }
        | { type: "done"; text: string }
        | { type: "error"; message: string };

      if (event.type === "chunk") onChunk(event.text);
      else if (event.type === "done") final = event.text;
      else throw new Error(event.message);
    }
  }

  return final;
}
