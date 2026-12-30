# Security

## Report a problem

Use [a private report](https://github.com/PedroMiyasaki/ringroad/security/advisories/new) on GitHub, and not an issue. I answer within a week. Fixes go into the latest version.

## What the bots can do

Assume that a bot can do whatever you can do at that computer. ringroad gives nobody new permissions, but it does start sessions that nobody is watching. So the bridge starts each coding tool in a mode that doesn't stop to ask you, and what stands guard then differs a lot:

| Tool | How the bridge starts it | What stands guard |
|---|---|---|
| Orca | The bots you created there, which start in Full access | Nothing asks. You can change that in each bot's settings |
| Claude Code | `--permission-mode auto` | A second model looks at each action. By default it refuses a force-push and a production deploy. It lets a push to `main` through |
| Codex | `--approve-for-me` | A sandbox, and a second model that decides what may leave it |
| Grok Build | `--permission-mode auto` | It stops at the actions it finds risky |
| OpenCode | `--auto` | Only what your own settings deny |

The chief and the area leads have the access that their own tool gives them. In OpenBot that is usually full access too. The plan names all of this before anything exists.

**"Never deploy" is an instruction, not a lock.** The bots are told to stop at a pull request. A bot that misreads something, or that somebody misleads, can still run a deploy script that works on that computer.

## What I would do before I trust it with a company

1. **Protect the main branch on GitHub.** A rule on the server holds even when an instruction doesn't.
2. **Keep the keys to production away from it.** If the deploy needs a key that isn't on that computer, no bot can deploy.
3. **Give the team a place of its own,** if anything else on your computer matters: a user account, a virtual machine or another computer. That is also the only real wall between two companies, because bots on one computer can open each other's files.
4. **Connect only the apps that an area needs,** and start with read access.
5. **Think about one switch in OpenBot,** Local scripts. It lets any program on your computer send the chief messages, answer its ordinary approval cards and change its settings. The team works without it: with `"wake": "log"` in `team.json`, a question waits in the log until the chief looks.

## Text that comes from outside

A web page, an e-mail, a quote from a supplier or an issue can contain instructions aimed at an agent. The bots are told to treat what they read as information. That lowers the risk and doesn't remove it. A bot with full access and your sign-ins that falls for such a text can do real damage, and the list above is for that case.

## What this puts on a computer

- **Instructions.** Markdown that an agent reads and follows. Read them before you install them, as you would with any skill.
- **The bridge.** A Node script with no dependencies. It starts your coding tool, writes messages to your bots' tool, writes the log, and runs `git`. It sends nothing anywhere else. If you set a webhook, it sends messages to that address, which has to be `https` unless it is this computer.
- **pstack,** if you say yes to it: one folder, downloaded with `git` from [github.com/cursor/plugins](https://github.com/cursor/plugins). It never updates itself. A newer one comes in only when you ask, and you are told what changed.

## Secrets

No sheet, ticket, log or instruction should ever hold one: only its name, and where it is kept. If you find a place where the skill makes an agent write a secret down, that is a security problem. Please report it.
