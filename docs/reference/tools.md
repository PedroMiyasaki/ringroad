# Tools, and what was tried

Four labels, so that you know what you are relying on:

- **Used.** Real work went through it for days.
- **Tried.** The real program did this, with a real model, and somebody looked at the result.
- **Tested.** A stand-in for the program did this, in the automated tests or in the lab.
- **Read.** It comes from the official documentation. Nobody has done it.

Everything below is from December 2026, on Windows 11.

## For the bots

| Tool | Used | Tried | Tested | Read |
|---|---|---|---|---|
| **OpenBot** | An earlier version of this team: one lead, one bot for each repo, the bridge up and down | | The whole setup, many times, in the lab. Up and down in the automated tests | macOS and Linux |
| **Grok Bot** | | | Its webhook, with a made-up address | Everything else |
| **ChatGPT dots** | | | | Everything |
| **Claude Duet** | | | | Everything |

## For the code

| Tool | Used | Tried | Tested | Read |
|---|---|---|---|---|
| **Orca** | An earlier version of this team, with builders and verifiers | | The whole setup, many times, in the lab. Every command of the bridge in the automated tests. The real app, 1.4.326, with a stand-in for the model: two bots on OpenCode, before and after it was closed and opened | macOS and Linux, a paired computer |
| **Claude Code** 2.1.358 | | A whole bug-fix ticket on a small test repo, with Haiku: a failing test, the fix, a verifier, a merge by hand, and a second message that closed it | Waiting for a turn to end, a failed session, nobody signed in, a repo that isn't trusted | A pull request through `gh` |
| **OpenCode** 2.5.1 | | Starting a session in a worktree, and going on with it. [Its shared server](../../skills/ringroad/references/tools/opencode.md#when-a-bot-runs-on-opencode-too), with 2.7.0 too | The same cases as Claude Code | A whole ticket |
| **Codex** 0.180.0 | | Starting one session, in a worktree | The same cases | A second message to a real session, a whole ticket |
| **Grok Build** 1.0.122 | | The program started, and said that nobody was signed in | The same cases | A session with a model, cloud agents |

## Installing it

Tried on 2026-12-30, with version 0.1.0 from the public address. All 48 of its files arrived, unchanged. Each was in an empty home folder, except OpenBot's, which was already in use.

| Way | |
|---|---|
| `npx skills`: add, update and remove | Tried, for Claude Code |
| Claude Code, as a plugin | Tried |
| Grok Build, as a plugin, in the terminal | Tried |
| A copy of the folder | Tried |
| OpenBot, with `create_skill` | Tried |
| Codex, as a plugin | Read |

## How to read this

**"Tested" says nothing about a tool's behaviour next month.** It says that the bridge does the right thing if the tool answers the way it did in December 2026. These tools change every week.

**When a page and the tool disagree, the tool is right.** Every tool's page tells the agent so.

**The gaps are an invitation.** If you use one of these on a Mac, or if you have Claude Duet, ten minutes of yours would fill a cell that I can't. [CONTRIBUTING.md](../../CONTRIBUTING.md) says what to send.

## Versions of what is around it

| | |
|---|---|
| Node, for the bridge | 18.3 or later. No dependencies |
| Node, for `npx skills` | 22.20 or later |
| pstack | The copy that is on your computer. `install-pstack` downloads it once, and `update-pstack` [brings it up to date](../guides/grow-or-close.md#bring-pstack-up-to-date) |
