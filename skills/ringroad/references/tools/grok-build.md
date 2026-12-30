# Grok Build, for the code

[Grok Build](https://docs.grok.com/build), which was called Cursor until 30 November 2026. The bridge uses its terminal program, `grok`, and starts one session for each piece of work. With Grok Bot, the chief starts cloud agents instead. Its name in `team.json` is `grok-build`.

**Partly tried,** with 1.0.122 on Windows: the bridge started the real program, and passed on its answer that nobody was signed in. The rest was checked against the options the program lists, and tested with a stand-in. **Not tried yet:** a session with a real model, and cloud agents.

## Look first

`check` says whether `grok` is there. It shows whether anybody is signed in only when a session starts: `grok login`. `grok sessions list` shows what the person already has.

## Two ways

| | From the terminal | Cloud agents |
|---|---|---|
| **When** | The code is on a computer the chief can reach | The bots live in Grok Bot, or nobody wants a computer to stay on |
| **Who starts a session** | The bridge | The chief, with its own tools: `"start": "chief"` |
| **Where a repo bot's text lives** | `<company folder>/<engineering>/repos/<repo bot>.md` | The same file. The chief pastes its text above the first message, because a cloud agent can't open the folder |
| **pstack** | From this computer | Added once in **Customize**, **From GitHub Repository**, `cursor/plugins` |

Grok Build also has **Projects,** with a coordinator that plans, delegates and never writes code itself. That is a repo bot in all but name. If the person has a plan that includes them, make one Project for each repo, put the text in its instructions, and let the chief write to its coordinator.

## Make the repo bots

Fill `assets/templates/repo-bot.md` into the file above. The line on how a builder and a verifier start:

> I start both as subagents, each in a worktree of its own (`isolation: worktree`), the builder first. A subagent sees none of this chat, so its task carries everything. The verifier begins by checking out the pull request at its current head.

In `team.json`, `run` sets the model and the effort. `grok models` lists what the person's account has.

## A piece of work, from the terminal

`down acme-api --work 0007` runs this:

```
grok --prompt-file <the message> --cwd <repo> --output-format streaming-json --permission-mode auto --add-dir <company folder> --session-id <a new id> --worktree=acme-api-0007 [-m <model>] [--reasoning-effort <effort>]
```

The next message about 0007 runs it with `--resume <id>`. Worktrees go in `~/.grok/worktrees`. A new one starts from the repo's current state, uncommitted changes included, so keep the repo's folder clean and on its base branch.

## Where ready shows

In the pull request, in the log, and in `grok dashboard`. `grok --resume <id>`, which `read` prints, opens the session.

## What runs without asking

`--permission-mode auto`: Grok Build looks at each action and stops at the risky ones. In a session that nobody is watching, such an action fails instead of asking. Cloud agents never ask, because each has a machine of its own.

## After the merge

Nothing wakes a session of the terminal: the person tells the chief, or the sweep brings up a `ready` that has been waiting. A cloud agent can follow its pull request, if it is asked to.

## Taking it down

`grok sessions delete` for the sessions, and `grok worktree list` and `grok worktree rm` for what they left on disk. Cloud agents and Projects are the person's to delete, in the app.
