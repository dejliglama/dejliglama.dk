# DejligLama.dk – Setup Guide

This guide explains how to get the portfolio site running on a new server.

---

## Requirements

- **Node.js** v20 or later (v20.x recommended)
- **npm** v10 or later (comes with Node.js)
- **PostgreSQL** v14 or later (or a hosted service like Neon, Supabase, or Railway)

---

## 1. Install Dependencies

```bash
npm install
```

---

## 2. Configure Environment Variables

Create a `.env` file in the project root (or set these as system environment variables):

```env
# PostgreSQL connection string
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE_NAME

# Secret key used to sign session cookies — use a long random string
SESSION_SECRET=replace-with-a-long-random-secret-string
```

**Tip:** You can generate a secure `SESSION_SECRET` with:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## 3. Set Up the Database

### Option A — Using the included SQL file (recommended for new servers)

Run `schema.sql` against your PostgreSQL database:

```bash
psql $DATABASE_URL -f schema.sql
```

Or open your database management tool (pgAdmin, TablePlus, etc.) and run the contents of `schema.sql`.

### Option B — Using Drizzle Kit

If you prefer to use Drizzle Kit to apply the schema:

```bash
npm run db:push
```

---

## 4. Start the Application

### Development mode (with hot reload)

```bash
npm run dev
```

The site will be available at **http://localhost:5000**

### Production mode

```bash
# Build the frontend and server
npm run build

# Start the production server
npm start
```

The site will be available at **http://localhost:5000** (or the port set in the `PORT` environment variable).

---

## 5. External Integrations

The site uses two external services that work out of the box without additional configuration:

| Feature | Service | Notes |
|---------|---------|-------|
| Yearly Forecasts | Hey.com RSS feed | Auto-fetched from `https://world.hey.com/dejliglama/feed.atom` |
| LinkedIn Posts | SociableKIT widget | Embedded via widget ID `25607082` — requires an active SociableKIT account |

---

## 6. The HEY Console (hey.dejliglama.dk)

`hey.dejliglama.dk` serves a personal mail console that reads your HEY mail and
drafts replies with Claude. It is the same Vercel project and the same bundle as
the portfolio: the hostname decides which app the root path renders, and `/hey`
always reaches the console.

**HEY has no IMAP, no POP, and no public REST API.** The only sanctioned
programmatic access is the `hey` CLI, which signs in through your browser and
keeps its credentials on your own machine. A page served from Vercel therefore
cannot read your mail, by design.

So the console is split in two:

| Half | Runs on | Holds |
|------|---------|-------|
| The console UI | Vercel, at `hey.dejliglama.dk` | Nothing. Static files. |
| `hey-bridge/` | Your own machine | HEY credentials, the Anthropic key, your mail |

The browser talks to the bridge over loopback. No mail and no key ever reaches
a server. See `hey-bridge/README.md` for how to run it.

### Adding the subdomain in Vercel

1. Project settings, Domains, add `hey.dejliglama.dk`.
2. Add the CNAME record Vercel gives you at your DNS provider.
3. Nothing else. The existing rewrite in `vercel.json` already sends every
   non-API path to `index.html`.

### Sending is off by default

The bridge turns every reply into a HEY draft unless it is started with
`HEY_BRIDGE_ALLOW_SEND=1`. Leave it off and nothing can be delivered without
you opening HEY and pressing send yourself.

---

## Port Configuration

By default the server listens on port **5000**. To change this, set the `PORT` environment variable:

```env
PORT=8080
```

---

## Project Structure

```
├── client/          # React frontend (Vite + TypeScript)
│   └── src/hey/     # HEY console served at hey.dejliglama.dk
├── hey-bridge/      # Local server bridging the HEY CLI to the console
├── server/          # Express backend
├── shared/          # Shared types and database schema
├── attached_assets/ # Static image assets
├── schema.sql       # PostgreSQL schema (for manual DB setup)
├── package.json     # Dependencies and scripts
└── SETUP.md         # This file
```

---

## Replit-Specific Plugins

The `vite.config.ts` includes Replit-specific Vite plugins (`@replit/vite-plugin-cartographer`, `@replit/vite-plugin-dev-banner`). These are harmless on non-Replit servers — they are only loaded when `process.env.REPL_ID` is defined — so no changes are needed.
