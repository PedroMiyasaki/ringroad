# pstack in your tool

pstack was written for Cursor, which is called Grok Build since 30 November 2026, and its files use that tool's names. Read this page once per session, then translate as you go. `<pstack>` is the folder that holds `skills/`, `agents/` and `docs/`: one level above the skills that `node "<company folder>/bridge" pstack` names.

- **In Grok Build** the names are the tool's own. You need nothing from this page.
- **In Claude Code** pstack's authors keep a page of their own, and it wins over this one: `<pstack>/docs/harness/claude-code.md`.
- **In any other tool,** the rest of this page. It is ours, not theirs: they support those two.

## Always

- **"Run /name", or "the *name* skill":** read `<pstack>/skills/<name>/SKILL.md` and follow it. Most of these skills are kept out of the list a model sees, so a skill that isn't in your list is still there.
- **A name with no match here:** say what the step wants in your own tool's words. If your tool can't do it at all, write one line, `Skipped: <step>, <reason>`, and go on. Don't stop, and don't invent a field that your tool's schema doesn't have.
- **Models:** the names in pstack's files are Cursor's defaults. Use your session's own model, unless the person or your instructions name another.
- **Whoever builds doesn't approve.** Where a step asks for a fresh pair of eyes and your tool has no subagents, a new session of its own does it.

## Names

| In pstack | Codex | OpenCode |
|---|---|---|
| `Task`, "spawn a subagent" | Ask for the subagent in words | `subagent` |
| `subagent_type: generalPurpose` | The default one | `general`, which can't start others |
| `poteto-agent`, `comment-sicko` | Tell the subagent to read `<pstack>/agents/<name>.md` first | The same, or the agent of that name if it is installed |
| `readonly: true` | Say in its task that it changes nothing, and look at `git status` afterwards | `explore` when it only reads; otherwise the same as Codex |
| `environment: "cloud"`, "in its own worktree" | A separate `codex exec --worktree`, because a worktree for a subagent isn't documented | A worktree made first, and its path in the task |
| `run_in_background` | Leave it out | Leave it out: subagents always do |
| `resume` | A new subagent, with the earlier result in its task | The earlier call's `sessionID` |
| `AskQuestion` | Ask in plain text, if somebody is there to answer | `question` |
| "Open a todolist" | Keep the list in your reply | A todo tool if there is one, or the same |
| `Grep`, `Glob` | `rg` | `grep`, `glob` |

## Places

| In pstack | Codex | OpenCode |
|---|---|---|
| `.cursor/rules/*.mdc` | `AGENTS.md` | `AGENTS.md` |
| `.cursor/skills/`, `~/.cursor/skills/` | `.agents/skills/`, `~/.agents/skills/` | `.opencode/skills/`, `~/.config/opencode/skills/` |
| A link to `github.com/cursor/plugins/…/pstack/<path>` | `<pstack>/<path>` on this computer | The same |

## Only in Cursor

Cursor Automations, Bugbot and cloud agents have no match elsewhere. Skip a step that starts or waits for one, with the line above. What Bugbot already wrote on a pull request is an ordinary comment: deal with it like any other. For "the built-in PR tool", use `gh pr create`.
