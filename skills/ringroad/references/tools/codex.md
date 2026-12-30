# Codex, for the code

[Codex](https://learn.chatgpt.com/docs) from its command line, `codex`. The bridge starts one session for each piece of work. Its name in `team.json` is `codex`.

**Partly tried,** with 0.180.0 on Windows: the bridge started one real session, in a worktree of its own. The rest was checked against the options the program lists, and tested with a stand-in. **Not tried yet:** a whole ticket, a second message to a real session, and macOS or Linux.

## Look first

`check` says whether `codex` is there and signed in. `codex agents` shows the sessions the person already has.

## Make the repo bots

A repo bot here is a file. Fill `assets/templates/repo-bot.md` into `<company folder>/<engineering>/repos/<repo bot>.md`. The first message of every session tells it to read that file, so nothing goes in the repo or in the person's own settings.

The line on how a builder and a verifier start:

> I ask for a subagent to build, and when it has ended, for a new one to verify. Both work in this session's worktree, one at a time. A subagent sees only its task, so the task carries everything. The verifier first checks that the tree is clean and at the pull request's current head.

In `team.json`, `run` sets the model and the effort: `{"model": "<model>", "effort": "high"}`. Without it they run on the person's own default.

## A piece of work

`down acme-api --work 0007` runs this, with the message on its input:

```
codex exec --approve-for-me --add-dir <company folder> --worktree -C <repo> --json -o <file for the answer> [-m <model>] [--effort <effort>] -
```

The next message about 0007 runs `codex exec ... resume <session>`, in the same worktree. Codex keeps its worktrees in `~/.codex/worktrees`, the 15 most recent ones, and saves a snapshot of one before it deletes it.

## Where ready shows

In the pull request, and in the log. `codex resume <id>`, which `read` prints, opens the session.

## What runs without asking

`--approve-for-me`: Codex works inside its sandbox, and a second model decides about whatever has to leave it, such as a commit, a push or a pull request. The sandbox alone can't commit or push. What the reviewer refuses fails instead of asking, and the session says so.

**On Windows,** the first run with `sandbox = "elevated"` in Codex's settings creates two local users, `CodexSandboxOffline` and `CodexSandboxOnline`, and firewall rules for them. Windows asks the person for permission. Tell them before the first ticket, so that it doesn't come as a surprise.

## After the merge

Nothing wakes the session. The person tells the chief, who passes it on with `down`. If nobody does, the sweep brings up a `ready` that has been waiting, and the chief looks with `gh pr view`.

## Limits

- `CODEX_HOME` says where Codex keeps the person's sign-in and sessions. Without it, that is `~/.codex`, for every company on this account.
- A project's own settings and MCP servers load only in a repo the person trusted.

## Taking it down

`codex archive <id>` puts a session away, and `codex delete <id>` removes it.
