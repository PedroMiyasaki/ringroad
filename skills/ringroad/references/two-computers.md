# Two computers, or a cloud

Read this only when the two tools don't share a computer. Three cases bring you here: a machine that belongs to one company only, which is the strongest wall there is; a bots' tool that lives in the cloud, as Grok Bot, ChatGPT dots and Claude Duet do; and coding sessions that run in a cloud. The team stays the same. This page says what changes.

This route has been tried less than the usual one. The sync is covered by the tests, between two copies of a folder. No real pair of computers has run it yet, so check each step before the next.

## Which case is it?

| | The repo bots can open the company folder | They can't |
|---|---|---|
| **What it looks like** | A second computer, or a cloud machine with a disk that stays | A cloud session that only gets the repo, such as Codex cloud or a Grok Build cloud agent |
| **The company folder** | A private git repo, cloned on both sides | On the bots' side only |
| **`elsewhere` in `team.json`** | `{"computer": "acme-mac", "folder": "/Users/ana/ringroad/acme"}` | `{"computer": "Codex cloud"}`, with no folder |
| **What `down` sends** | Paths as they are over there | The whole ticket, and pstack by its public address |
| **What comes back** | `log` and `up`, as always | The last message of the session: one line that starts with `ready` or `stuck`, which the chief writes in the log, or a question for the chief |

## One folder, two copies

1. **The person makes a private repo** for the company folder and nothing else, such as `acme-ringroad`. It holds names, decisions and tickets, so it is never public, and it holds no secret, like the folder itself.
2. In the company folder: `git init`, a first commit, `git push -u origin HEAD`. `init` already left the two files that matter. `.gitattributes` makes the log merge by itself, line by line. `.gitignore` keeps `bridge/state/` on its own computer.
3. Clone it on the other side.
4. In `team.json`, set `"sync": "git"` and fill in `elsewhere`. The same file serves both sides, because the bridge finds out which one it is on by comparing folders.
5. Run `check` on both.

From then on each command brings in what the others wrote before it works, and sends out what it wrote. A message to the other side opens with the command that brings its ticket over. A bot that edits a sheet by hand runs `sync` afterwards. When the other side can't be reached, a line of the log stays here, the command says so, and the next one that works sends it out. If two computers change the same line of a sheet, the bridge stops and says which file. Both facts stay, and the bot that owns the sheet joins them.

## The way down

- **Orca** reaches a paired computer by itself. `computer` is then the name that `orca environment list` shows. The person pairs the two: `tools/orca.md`, "On another computer".
- **A command-line tool** can only be started where it is. `down` prints the message, and somebody starts the session there: the chief, if its tool can run a command on that computer, or a bot that lives there.
- **A cloud agent** is started by the chief, with its own tool. Set `"start": "chief"`, and `down` prints the message for it to pass on.

## The way up

Programs on another computer can't use `"wake": "app"`. Use `webhook` where the bots' tool has one, and `log` where it doesn't. The address and the secret go in the environment of the computer where the repo bots work. `bridge.md`, "How a message reaches the chief", has the names.

- Messages are not kept while the bots' tool is off. The script tries three times, then tells the bot that the line is in the log, where the chief's sweep finds it.
- A webhook that answers 401 or 403 has the wrong secret, or that computer's clock is off.

## What that computer needs

Its own coding tool with the person's sign-in, pstack, `git`, `gh` and Node. The chief works with pstack too, so it is needed on both sides. You can't click there: give the person the list that `check` prints on that computer.
