# hey-bridge

The local half of the HEY console at [hey.dejliglama.dk](https://hey.dejliglama.dk).

## Why this exists

HEY has no IMAP, no POP, and no public REST API. The only sanctioned
programmatic access is the [`hey` CLI](https://github.com/basecamp/hey-cli),
which signs in through your browser and keeps its credentials in your system
keychain, on your machine.

So a page served from Vercel cannot read your mail, and it should not be able
to. This bridge runs on your laptop, wraps the CLI, and is the only thing that
ever touches your mailbox or your Anthropic key. The hosted console is just a
user interface pointed at it.

Nothing about your mail is stored on a server. Nothing is logged anywhere but
your own terminal.

## Setup

Install and sign in to the HEY CLI first:

```bash
curl -fsSL https://hey.com/install-cli | bash   # macOS, Linux, WSL2
hey                                             # browser sign-in
```

Then start the bridge:

```bash
cd hey-bridge
npm install
ANTHROPIC_API_KEY=sk-ant-... npm start
```

It prints a pairing token on first run and stores it in `~/.hey-bridge/token`.
Open the console, paste the token once, and the browser remembers it.

## Sending is off by default

Every reply and every new message becomes a **HEY draft** unless you start the
bridge with sending explicitly enabled:

```bash
HEY_BRIDGE_ALLOW_SEND=1 npm start
```

Leave it off and the worst case is a draft you did not want. The console shows
which mode the bridge is in.

## Settings

| Variable | Default | What it does |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | none | Key for drafting. An `ant auth login` profile works instead. |
| `HEY_BRIDGE_PORT` | `4317` | Port to listen on. |
| `HEY_BRIDGE_HOST` | `127.0.0.1` | Loopback only. Do not expose this to a network. |
| `HEY_BRIDGE_TOKEN` | generated | Pairing token. Generated once and stored if unset. |
| `HEY_BRIDGE_ALLOW_SEND` | off | Allows real delivery instead of drafts. |
| `HEY_BRIDGE_ORIGINS` | none | Extra allowed browser origins, comma separated. |
| `HEY_BRIDGE_MODEL` | `claude-opus-5` | Model used for drafting. |
| `HEY_BRIDGE_EFFORT` | `medium` | Thinking effort, from `low` to `max`. |
| `HEY_BRIDGE_SIGNATURE` | `Kåre` | Whose voice the drafts are written in. |
| `HEY_BRIDGE_DEBUG` | off | Logs every CLI invocation. |

## If the browser refuses to connect

Some browsers block an HTTPS page from calling `127.0.0.1` at all. Safari is
the strict one. Build the site once and the bridge will serve the console
itself, from the same origin, with nothing to block:

```bash
npm run build          # in the repo root
npm start              # in hey-bridge
```

Then use `http://127.0.0.1:4317/hey` instead of the hosted console.

## API

All routes except `/v1/ping` require `Authorization: Bearer <token>`.

| Route | Purpose |
| --- | --- |
| `GET /v1/ping` | Liveness, no auth, so the console can tell "not running" from "wrong token". |
| `GET /v1/status` | CLI version, signed-in identity, whether sending is on. |
| `GET /v1/boxes` | Your mailboxes. |
| `GET /v1/boxes/:box/threads` | Threads in a box, paginated with `?page=`. |
| `GET /v1/threads/:id` | One thread as Markdown. |
| `GET /v1/search` | `?q=` plus `from`, `to`, `subject` and `date`. |
| `POST /v1/draft` | Streams a reply draft as server-sent events. |
| `POST /v1/reply` | Replies to a thread, as a draft unless sending is enabled. |
| `POST /v1/compose` | Starts a new message, same rule. |

Arguments reach the CLI through `execFile` with an argument array, never a
shell, and path parameters are validated before use.
