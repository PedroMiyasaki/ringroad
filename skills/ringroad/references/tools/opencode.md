# OpenCode, for the code

[OpenCode](https://opencode.ai) from its command line, `opencode`. It works with whichever model accounts the person connected, so this is the page for a team that isn't tied to one provider. The bridge starts one session for each piece of work. Its name in `team.json` is `opencode`.

**Tried** with 2.5.1, on Windows: starting a session, and going on with it in the same worktree. **Not tried yet:** a whole ticket from build to pull request, and macOS or Linux.

## Look first

`check` says whether `opencode` is there, how many models are connected, and whether the one in `team.json` is among them.

## Make the repo bots

A repo bot here is a file. Fill `assets/templates/repo-bot.md` into `<company folder>/<engineering>/repos/<repo bot>.md`. The first message of every session tells it to read that file, so nothing goes in the repo or in the person's own settings.

The line on how a builder and a verifier start:

> I start both with the `subagent` tool, agent `general`, the builder first. It works in this session's worktree. For the verifier I make a clean one, with `git worktree add --detach FOLDER BRANCH`, and put its path in the task. A subagent sees none of this chat, so its task carries everything.

In `team.json`, `run` sets the model, by the name that `opencode models --standalone` lists, and the effort: `{"model": "claude-agent/opus", "effort": "high"}`. Name one. Without it, the session runs on the person's default, which may be whatever they used last.

## A piece of work

`down acme-api --work 0007` runs this in the repo's folder, with the message on its input:

```
opencode run --worktree=acme-api-0007 --title "acme-api 0007" --format json --auto [-m <model>#<effort>]
```

The next message about 0007 runs it with `--session <id>`, and goes on in the same worktree.

## Where ready shows

In the pull request, and in the log. `opencode --standalone --session <id>`, which `read` prints, opens the session.

## What runs without asking

`--auto` lets through whatever the person's settings don't deny. There is no second model looking at each action, as there is in Claude Code and Codex. So the settings are the guard: look at `permission` in the person's OpenCode settings, and propose a `deny` for a force-push and for whatever deploys. That is their file, so they decide.

## When a bot runs on OpenCode too

This part is for every team with a bot that runs on OpenCode: a chief that OpenBot runs on it, or a repo bot in Orca.

OpenBot and Orca give each of their bots a server of its own. OpenCode's commands don't. Typed by a person, a script or a bot, they talk to a shared server in the background, and start it when there is none. A new one takes up every conversation that it finds in the middle of a turn. It can't tell one that was cut off from one that another OpenCode is still working on. So two copies of the same bot go on at once, in the same folder, and neither knows about the other.

It happened to the agent that was publishing this repo, on 2026-12-30. It ran `opencode session list`, and for almost five minutes there were two of it. In a clean folder it happened in four tries out of four, with 2.5.1 and with 2.7.0:

| What runs while a bot is in the middle of a turn | A second copy |
|---|---|
| `opencode models` or `opencode session list` | Yes |
| The same two, with `--standalone` | No |
| `opencode run` | No |
| The first two, after `opencode service set disabled true` | No |

So there are two things to do:

- **You add `--standalone`** to every `opencode` command but `run`. The bridge does too.
- **Propose the setting to the person** before the first bot starts: `opencode service set disabled true`. It is OpenCode's [own way](https://opencode.ai/docs/cli#background-service) to give each command a private server, and it covers what the person types. It is their setting, so they decide. While it is on, OpenCode can't be paired with another device. `opencode service unset disabled` takes it back.

The bots don't notice the setting. **Tested** on 2026-12-30, with the real programs and a stand-in for the model: two bots in Orca 1.4.326, and a conversation opened the way OpenBot does it, with OpenCode 2.7.0. They started, went on, and still knew everything after they were closed and opened.

## After the merge

Nothing wakes the session. The person tells the chief, who passes it on with `down`. If nobody does, the sweep brings up a `ready` that has been waiting, and the chief looks with `gh pr view`.

## Taking it down

`opencode session list --standalone` shows the sessions, and `opencode session delete <id> --standalone` removes one. `git worktree list`, in the repo, shows what they left behind, and `git worktree remove` takes it out.
