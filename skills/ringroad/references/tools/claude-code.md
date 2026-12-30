# Claude Code, for the code

[Claude Code](https://code.claude.com/docs) from its command line, `claude`. The bridge starts one background session for each piece of work. Its name in `team.json` is `claude-code`.

**Tried** with 2.1.358, on Windows, in December 2026: a whole bug-fix ticket on a small test repo, with Haiku. A builder pushed a failing test and the fix, a verifier ran both, the merge was done by hand, and a second message closed the ticket. No window opened on the screen. **Not tried yet:** a pull request through `gh`, a long ticket, and macOS or Linux.

## Look first

`check` says whether `claude` is there and signed in. `claude agents --json --all` lists the sessions the person already has.

## Make the repo bots

A repo bot here is a file. Fill `assets/templates/repo-bot.md` into `<company folder>/<engineering>/repos/<repo bot>.md`. The first message of every session tells it to read that file, so nothing goes in the repo or in the person's own settings.

The line on how a builder and a verifier start:

> I start both as subagents with `isolation: worktree`, the builder first. A subagent sees none of this chat, so its task carries everything. The verifier begins by checking out the pull request at its current head.

In `team.json`, `run` sets the model and the effort of these sessions: `{"model": "opus", "effort": "high"}`. Without it they run on the person's own default.

**Once for each repo,** the person runs `claude` in its folder and accepts that they trust it. Until then a background session is refused, and `down` says so. It is one of the clicks of step 8.

## A piece of work

`down acme-api --work 0007` runs this in the repo's folder:

```
claude --bg [--model <model>] [--effort <effort>] --permission-mode auto --name "acme-api 0007" "<the message>"
```

The session moves to a worktree of its own, under `.claude/worktrees/`, before it edits anything. A second message about 0007 waits for the turn to end and goes on in the same session. Between turns, the bridge first stops the process that Claude Code leaves waiting, which keeps the conversation. Without that, resuming it would start a copy.

Add `.claude/worktrees/` to the repo's `.gitignore`. That is a change to the repo, so it is a good first ticket.

A new worktree starts from the default branch on the remote. If the base is another branch, say so in the ticket.

## Where ready shows

In `claude agents`, the person's own list of sessions, and in the pull request. `claude attach <id>`, which `read` prints, opens the session, and the person can answer there.

## What runs without asking

The bridge asks for the `auto` mode: a second model looks at each action before it runs. By default it refuses a force-push, a production deploy, and a merge that no person approved. It lets a push through to any branch, `main` included, so protect `main` on GitHub. It works with Opus and Sonnet from 4.6 on, with Haiku 5.5 and with Fable. With another model the session asks, and nobody is there to answer.

When a session waits for the person, `read` shows `It waits for the person in Claude Code`, and it is marked in `claude agents`.

## After the merge

Nothing wakes the session. The person tells it, in the session, or tells the chief, who passes it on with `down`. If nobody does, the sweep brings up a `ready` that has been waiting, and the chief looks with `gh pr view`.

## Limits

- The bridge gives the session no extra folders with `--add-dir`: each one would need a click of trust. In the `auto` mode it reads and writes in the company folder anyway.
- What a session learns about a repo goes in Claude Code's own memory, which every worktree of that repo shares. A verifier can read there what a builder wrote. Its task says to trust only what it runs.
- Without a remote, or without `gh`, work ends at a branch.

## Taking it down

`claude rm <id>` for each session: it takes the worktree with it, and refuses while there is work in it that wasn't pushed. The conversation stays in `claude --resume`.
