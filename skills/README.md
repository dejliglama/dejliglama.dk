# Local agent skills

Skills that run on your own machine, in Claude Code or Claude Desktop, next to the
signed-in HEY CLI. They are not part of the website and are never deployed.

## hey-reply

Drafts email replies in your voice, in Danish or English. It reads the whole thread,
looks at how you have written to that person before, and hands back a draft body with
anything it had to guess left in square brackets.

### Install

```bash
mkdir -p ~/.claude/skills
ln -s "$(pwd)/skills/hey-reply" ~/.claude/skills/hey-reply
```

A symlink means editing the file in this repo updates the installed skill, so your
tuning stays in version control. Copy the directory instead if you would rather it not
change under you.

For Claude Desktop, put it in the shared agent skills directory instead:

```bash
mkdir -p ~/.agents/skills
ln -s "$(pwd)/skills/hey-reply" ~/.agents/skills/hey-reply
```

### It needs the HEY tools to be useful

The skill knows how you write. It does not, by itself, know how to read your mail.
Connect the HEY CLI first so the agent has the tools:

```bash
hey setup claude                 # installs HEY's own skill and plugin
claude mcp add hey -- hey mcp    # or point Claude Desktop at `hey mcp`
```

Both run locally against the credentials in your keychain. Nothing goes to a server.

### Tune it

The bottom of `hey-reply/SKILL.md` has two sections worth filling in:

- **Standing preferences** for the things you answer the same way every time.
- **Voice samples**, where three to five of your actual sent replies do more good than
  every rule above them.
