# Local agent skills

Skills that run on your own machine, next to the signed-in HEY CLI. They are not part of
the website and are never deployed.

## hey-reply

Works through your HEY mail. It sweeps the Imbox and Screener, proposes what to file,
ignore or spam, and drafts replies in your voice in Danish or English, matched to how you
have written to that person before. Anything it had to guess comes back in square
brackets, and it will not send a draft that still contains one.

It follows a rule file that it grows every time you correct it, so the same decision is
not put to you twice.

### The rule file

Rules live at `%USERPROFILE%\.hey-reply\rules.md`, deliberately outside the skill, so
they survive reinstalling it. The skill creates it from a template on first run.

It has sections for what may happen automatically, what to propose, what never to do,
per-sender handling, and a Learned section the assistant appends to when you override it.
Edit or delete any line at any time. Rules nearer the top win when two collide.

Spam, trash and Screener decisions always need your nod, however clear a rule looks,
because denying a sender is close to unrecoverable and marking a real correspondent as
spam trains the filter against someone you need to hear from.

### One honest limitation

Dispatch is pull, not push. It cannot watch your mail and interrupt you. You start a
sweep by asking, in whatever words you like, and it works from there. "Continually" in
practice means whenever you pick up your phone and ask, not a notification arriving on
its own.

## Reaching it from your phone

Use **Dispatch**, the research preview in Claude Cowork that turns your phone into a
remote control for Claude on your PC. You message Claude from the mobile app, and it runs
on the PC, where the HEY CLI is signed in and this skill is installed.

That is the whole answer. No public server, no tunnel, no OAuth, nothing exposed to the
internet, because your phone never talks to your mail. It talks to Claude on your PC, and
Claude does the work locally.

The one requirement: **the PC has to be awake with Claude Desktop running.** Dispatch is a
remote control, not cloud computing. If the machine sleeps, Dispatch stops.

Setup is a QR code scan in Claude Desktop, under Cowork, Dispatch. Available on Pro.

## Install on Windows

### 1. The HEY CLI

```powershell
irm https://hey.com/install-cli.ps1 | iex
hey                                  # browser sign-in
```

### 2. This skill

Claude Desktop and Claude Code keep skills in different places and do not sync, so it
depends which one you are driving.

For **Claude Desktop and Cowork**, which is what Dispatch runs on, install the packaged
`hey-reply.skill` file through the app's own skills interface. That is the supported path,
and it puts the skill where Cowork looks for it.

For **Claude Code**, copy the folder:

```powershell
mkdir "$env:USERPROFILE\.claude\skills" -Force
Copy-Item -Recurse skills\hey-reply "$env:USERPROFILE\.claude\skills\"
```

`SKILL.md` has to sit at the root of the `hey-reply` folder, not nested one deeper.

### 3. The HEY tools

The skill knows how you write. It does not, by itself, know how to read your mail. Connect
the CLI so the agent has tools:

```powershell
hey setup claude
claude mcp add hey -- hey mcp
```

For Claude Desktop, add `hey mcp` as a local MCP server in
`%APPDATA%\Claude\claude_desktop_config.json`.

## Tune it

The bottom of `hey-reply/SKILL.md` has two sections worth filling in:

- **Standing preferences** for the things you answer the same way every time.
- **Voice samples**, where three to five of your actual sent replies do more good than
  every rule above them.

Editing the file in this repo does not update an installed copy on Windows, since it was
copied rather than linked. Re-copy, or re-install the packaged skill, after you edit.

## What this replaces

`hey-bridge/` and the console at `hey.dejliglama.dk` were built before Dispatch was on the
table. They still work, and the bridge is a reasonable fallback if you ever want a
purpose-built mail interface in a browser. For getting at your mail from a phone, Dispatch
plus this skill is simpler and exposes nothing.
