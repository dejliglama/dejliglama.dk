# HEY actions, exactly as the CLI takes them

Read this before proposing or executing any organising action. Getting an id kind wrong
is the most likely way to act on the wrong thread, and the CLI does not retry writes, so
a wrong call is not automatically recoverable.

## The id trap

Every organising action below takes a **topic id**, not a message or thread id. Topic ids
come back from `hey box view`, `hey label view`, `hey search`, and collection listings.

The Screener is the exception: it uses **clearance ids**, which come only from
`hey screener list`, and which are not contact ids and not topic ids.

If you have an id and cannot say which listing produced it, re-list rather than guess.

## Reading

| What | Command |
| --- | --- |
| Mailboxes | `hey box list` |
| Threads in a box | `hey box view imbox` (`--json`, `--count`, `--page <next_page>`) |
| One thread | `hey thread read <topic_id> --markdown --allow-partial` |
| Search | `hey search "text"`, or `--from`, `--to`, `--subject`, `--date`, `--label`, `--in` |

## Marking and moving

| What | Command |
| --- | --- |
| Mark seen | `hey seen <topic_id>` |
| Mark unseen | `hey unseen <topic_id> [<topic_id>...]` |
| Move | `hey move <topic_id> [...] --to <box>` |
| Ignore a thread | `hey ignore <topic_id>` |
| Stop ignoring | `hey stop-ignoring <topic_id>` |

Box names: `Imbox`, `The Feed`, `Set Aside`, `Reply Later`, `Paper Trail`. Moving a Reply
Later thread to the Imbox clears its Reply Later status.

## Spam and trash

| What | Command |
| --- | --- |
| Spam | `hey spam <topic_id>` |
| Trash | `hey trash <topic_id>` |

Both need an explicit nod every time, even when a rule appears to cover it. See the
confirmation rules in SKILL.md.

## Screener

| What | Command |
| --- | --- |
| Waiting senders | `hey screener list` (returns clearance ids) |
| Count only | `hey screener list --count` |
| Approve | `hey screener approve <clearance_id>` |
| Approve into a box | `hey screener approve <clearance_id> --box "The Feed"` |
| Deny | `hey screener deny <clearance_id> [...]` |
| Deny and train the filter | `hey screener deny <clearance_id> --spam` |
| Already decided | `hey screener history` |

`hey screener clear` empties the queue without deciding anything. Do not call it. It
discards decisions he has not made, and there is no listing to recover them from.

## Labels

| What | Command |
| --- | --- |
| List labels | `hey label list` |
| Threads with a label | `hey label view <label_id> --all` |
| Apply | `hey label add <topic_id> --to <label_id>` |
| Create and assign | `hey label create "name" <topic_id>` |
| Remove one | `hey label remove <topic_id> --from <label_id>` |
| Remove all | `hey label remove <topic_id> --from all` |

## Deferring

| What | Command |
| --- | --- |
| Surface now | `hey bubble up <topic_id> --now` |
| On a date | `hey bubble up <topic_id> --on 2026-09-04` |
| Tomorrow morning | `hey bubble up <topic_id> --tomorrow` |
| Weekend | `hey bubble up <topic_id> --weekend` |
| What is scheduled | `hey bubble list` |
| Cancel | `hey bubble pop <topic_id>` |

## Set Aside groups

`hey set-aside view`, `hey set-aside group list`, `hey set-aside group view <group_id>`,
`hey set-aside group create <topic_id> [...]`, `hey set-aside group add <topic_id> --to
<group_id>`, `hey set-aside group remove <topic_id>`, `hey set-aside group delete
<group_id>`.

## Writing

| What | Command |
| --- | --- |
| Reply as draft | `hey reply <topic_id> -m "body" --draft` |
| New message as draft | `hey compose --to a@b.dk --subject "..." -m "body" --draft` |
| Attach | add `--attach ./file` (repeatable) |

Drop `--draft` only when he has said to send this specific message.

## Todos

`hey todo list`, `hey todo add "task"`, `hey todo complete <id>`, `hey todo uncomplete
<id>`, `hey todo delete <id>`.

## Through MCP instead of the shell

The MCP server exposes gateway tools rather than one tool per command: `hey_boxes`,
`hey_search`, `hey_threads`, `hey_contacts`, `hey_todos`, `hey_calendar`, `hey_identity`.
Each dispatches named actions. Call the `describe` action on a tool to get the parameter
schema for its actions rather than assuming the shape. The id rules above still apply.
