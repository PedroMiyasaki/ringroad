# Engineering with pstack

[pstack](https://github.com/cursor/plugins/tree/main/pstack) is a set of engineering playbooks and principles for agents, by [Lauren Tan](https://x.com/poteto). It isn't part of this repo, and ringroad doesn't work without it.

## Why it isn't optional

A team of agents multiplies whatever each one does. If one agent says "fixed" without having reproduced the bug, five of them say it five times as fast, and you are the one who finds out.

pstack settles what has to happen before an agent may say that something works. A bug starts by reproducing it. A refactoring starts by pinning today's behaviour. Proof is something that was run and seen, never "it compiles". "the agent that judges a change is never the one that wrote it" ([pstack guide](https://raw.githubusercontent.com/cursor/plugins/main/pstack/docs/guide/06-verify-and-ship.md)).

With that in place, you can let go of a ticket and look at the proof when it comes back. Without it, every ticket needs you in the middle.

I could have written rules of my own. They would be worse, they would age, and nobody else would be improving them.

## Who uses it, and for what

| Who | What for | How it gets there |
|---|---|---|
| **Chief** | Triage, investigations, designs across repos, tickets, looking at production | Its instructions tell it to run `pstack` once per session |
| **Repo bot** | Specs, and judging what comes back | The same |
| **Builder** | The playbook that the ticket names: `bug-fix`, `feature`, `refactoring`, `perf-issue`, `prototype` | Its spec opens with what `pstack <playbook>` prints, and what everyone at the company knows |
| **Verifier** | What counts as proof, and where a change breaks something else | Its spec opens with what `pstack verify` prints, and the same lines |

The area leads don't use it. A summary for support isn't code.

Every ticket names its playbook. The bridge turns away a ticket that doesn't, while the chief still has it in hand, because the kind of work decides how it is done.

## How it reaches a tool it wasn't written for

pstack was written for Cursor, now called Grok Build, and its authors support that and Claude Code. The playbooks are Markdown, and any agent that can read a file can follow them. Three things make that work here:

1. **They are read by path.** `node "<company folder>/bridge" pstack` finds pstack on this computer, wherever it is, and prints which files to open. Nothing is installed in any tool, no settings change, and no path is written in a bot's instructions, because the folder can move.
2. **A page translates the names.** pstack says `Task` where another tool says `subagent`. [`pstack.md`](../../skills/ringroad/scripts/bridge/pstack.md) has the table. It is mine, not theirs. If something in it is wrong, that is a bug here.
3. **`check` looks for it.** A team isn't ready until pstack is on the computer and each engineering bot has said in the log that it opened.

If you already have pstack as a plugin, that copy is used. If not, the setup asks first, and then `install-pstack` downloads one folder into `~/.local/share/pstack`. It stays as it was that day until you [ask for a newer one](../guides/grow-or-close.md#bring-pstack-up-to-date).

## Where the two disagree

Lauren Tan doesn't believe in written plans: "the best spec is code" ([pstack README](https://raw.githubusercontent.com/cursor/plugins/main/pstack/README.md)). Here a ticket is written, because it crosses from one tool to another and has to say everything. So it says what will be true and what would prove it, and stays out of how.

"Work comes down, little goes up" is this repo's rule, not pstack's. In pstack's own autopilot, the agents that own pull requests report at set points. Don't blame Lauren for mine.
