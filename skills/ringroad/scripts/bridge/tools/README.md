# A tool is one file

The bridge knows two kinds of tool. `bots` is the one the chief and the area leads live in. `code` is the one the repos are worked on with. `team.json` names one of each, and a name leads to the file of that name in this folder. Without a file, `any-bots.mjs` or `any-code.mjs` answers, and that is enough for many tools: Grok Bot, ChatGPT dots and Claude Duet have no file here because they need none.

Write one when the bridge can do more for the tool than those two do. It has a default export:

| For | Field | What it does |
|---|---|---|
| both | `side`, `name` | `"bots"` or `"code"`, and the name as people write it |
| both | `checkComputer(add, company)` | Calls `add(name, state, detail, wayOut)` for what this computer needs. State is `ok`, `missing`, `weaker` or `elsewhere` |
| bots | `instructionsOf(bot, companyFolder)` | The path of that bot's instructions, or `null` |
| bots | `wake(company, { message, id })` | Puts a message in the chief's chat. The same `id` twice must arrive once |
| bots | `checkWake(company, add)` | Whether that would work now |
| bots | `sign({ secret, id, body })` | Only if its webhooks want something else than a bearer token: the headers |
| code | `turn({ session, title, prompt, options, shared, record, began })` | One turn of a session: starts one if `session.id` is empty, goes on if it isn't. Calls `began(id)` as soon as the id is known, and returns `{ ok, text }` when the turn ends |
| code | `toOpen(session)` | The command with which the person opens that session |
| code | `hasStandingBots`, `send`, `read`, `checkBots`, `open`, `nameHere` | Only for a tool whose repo bots stay, as Orca's do. See `orca.mjs` |

For a coding tool with a command line, `oneRun` in `../lib/sessions.mjs` does most of the work: `opencode.mjs` is a good one to copy.

Three rules:

- **Never through a shell.** `run` and `follow` in `../lib/base.mjs` start a program with a list of arguments, so a message can say anything without being run.
- **The person's own sign-in.** `personsEnv()` leaves out what the bots' tool put in the environment.
- **The tool's own guard stays on.** Nobody is there to answer a session's questions, so use the mode in which the tool reviews what it does by itself. OpenCode has no such mode, only one that allows what the person's settings don't deny, and its page says so.

Then a page in `references/tools/`, a test in `tests/`, and the date you tried it.
