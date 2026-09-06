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

### Running it on a schedule

Cowork scheduled tasks can run a sweep on a cadence rather than waiting for you to ask.
The options are manual, hourly, daily, weekday and weekly, so hourly is as continuous as
this gets.

Because the sweep needs the local CLI, it only runs while the machine is awake with Claude
Desktop open. A task that was due while the machine slept is skipped and runs on the next
wake, and you get a notification saying so.

**Unattended runs are read-only.** Nobody is there to approve anything, so a scheduled
sweep sorts the mail, applies only rules from the Auto section, and writes a digest. It
takes no action needing a nod, sends nothing, and does not add rules to the Learned
section, since a rule only counts once you have agreed to it. Proposals wait for you.

Set it up in this order, which is also the documented way: run one sweep by hand in
Cowork, check the output is what you want, then type `/schedule` to turn that exact
process into the recurring one. Scheduling something you have not watched run once is how
you end up with an hourly task doing the wrong thing.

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

## First run, at the PC

Everything below needs the machine where the HEY CLI signs in, so this is the part that
waits until you are home. Work down in order and stop at the first thing that misbehaves.

**1. Install and sign in to the CLI.**

```powershell
irm https://hey.com/install-cli.ps1 | iex
hey
hey doctor
```

`hey doctor` diagnoses the install. Do not continue until it is clean.

**2. Check the CLI on its own, before any AI is involved.**

```powershell
hey box view imbox
hey screener list --count
```

If these look right, the foundation is sound. If they do not, nothing above them will
work, and the problem is the CLI rather than the skill.

**3. Connect the tools and install the skill.** Add `hey mcp` as a local MCP server in
`%APPDATA%\Claude\claude_desktop_config.json`, then install `hey-reply.skill` through
Claude Desktop's skills interface. Restart Claude Desktop.

**4. Verify the mapping before trusting anything.** Ask Claude at the desk, not on the
phone: *"list what is in my Imbox"*. Compare it against the HEY app on screen.

This is the check that matters most. The skill reads the CLI's JSON by shape rather than
by field name, so the first listing is where a mismatch would show up. If a sender,
subject or date column looks wrong or empty, say so and it is a small fix. Do not skip
ahead while this is off.

**5. Try one sweep, read-only.** Ask for a sweep and approve nothing. Read what it
proposes and check the reasoning against what you would have done. This costs you one
conversation and tells you whether the rules are pitched right.

**6. Try one draft.** Pick a thread with real history and ask for a reply. The test is
whether it sounds like you, not whether it is correct. If it does not, the fix is voice
samples rather than more rules.

**7. Only then, pair Dispatch.** Claude Desktop, Cowork, Dispatch, scan the QR code.
Everything is already working locally at that point, so if the phone misbehaves you know
it is Dispatch and not the setup.

**8. Fill in the two sections.** Voice samples at the bottom of `SKILL.md`, and your first
real rules in `%USERPROFILE%\.hey-reply\rules.md`. Leave the Auto section empty until a
few sweeps have shown you what you always approve anyway.

### What is worth reporting back

The mapping in step 4, whether the draft in step 6 sounded like you, and anything the
sweep proposed that made you wince. Those three shape the next revision.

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
