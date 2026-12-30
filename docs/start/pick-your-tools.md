# Pick your tools

A team lives in two tools. The chief and the area leads need chats that stay, a memory and a clock. The repo bots need a place to work on code. Any tool of the first table works with any tool of the second.

## If you don't want to compare

- **You already pay for one of them.** Start there. The team can move later, because it lives in its folder and not in a tool.
- **You want what has been tested most.** OpenBot for the bots, Orca for the code.
- **You want each lead to be a colleague with its own chat and memory.** OpenBot or Grok Bot. ChatGPT dots and Claude Duet give you one assistant with several threads.
- **You don't want a computer that stays on.** Grok Bot with Grok Build's cloud agents.
- **You don't want to depend on one company's models.** OpenCode for the code.

## For the bots

| Tool | What a lead is there | Where it runs | How a stuck repo bot reaches the chief | Tried |
|---|---|---|---|---|
| [OpenBot](../../skills/ringroad/references/tools/openbot.md) | An agent of its own | Your computer | At once, by a local program | Yes |
| [Grok Bot](../../skills/ringroad/references/tools/grok-bot.md) | A Bot of its own | xAI's cloud | At once, by a webhook | From the docs |
| [ChatGPT dots](../../skills/ringroad/references/tools/chatgpt-dots.md) | A thread of your one dot | OpenAI's cloud, connected to your computer | At the chief's next look at the log | From the docs |
| [Claude Duet](../../skills/ringroad/references/tools/claude-duet.md) | A channel of your one Duet | Anthropic's cloud, through a Claude Code session on your computer | At the chief's next look at the log | From the docs |

## For the code

| Tool | What a repo bot is there | Who starts the work | Tried |
|---|---|---|---|
| [Orca](../../skills/ringroad/references/tools/orca.md) | A bot with a chat that stays | The bridge | Yes |
| [Claude Code](../../skills/ringroad/references/tools/claude-code.md) | A file, and a session for each ticket | The bridge | A whole ticket |
| [OpenCode](../../skills/ringroad/references/tools/opencode.md) | A file, and a session for each ticket | The bridge | Sessions, no whole ticket |
| [Codex](../../skills/ringroad/references/tools/codex.md) | A file, and a session for each ticket | The bridge, or the dot | One session |
| [Grok Build](../../skills/ringroad/references/tools/grok-build.md), the new name of Cursor | A file, and a session for each ticket | The bridge, or the chief in the cloud | Up to the sign-in |

[Tools, and what was tried](../reference/tools.md) says exactly what was seen, and when.

## The four usual pairs

| Pair | Why together |
|---|---|
| **OpenBot + Orca** | Both on your computer, and both with bots that stay. The bridge carries messages in both directions |
| **Grok Bot + Grok Build** | One account. The chief starts cloud agents with its own tools |
| **ChatGPT dots + Codex** | One account. The dot starts Codex tasks on your computer |
| **Claude Duet + Claude Code** | One account. Duet can't run a program, so one Claude Code session is its desk |

## Before you decide

- **Both sides spend your plan.** If both tools use the same account, they spend the same limit.
- **Windows is where it was tested.** macOS and Linux run the automated tests, and nobody has set up a team there yet.
- **Your tool isn't here?** [Bring your own tool](../guides/bring-your-own-tool.md) says what it has to offer.
