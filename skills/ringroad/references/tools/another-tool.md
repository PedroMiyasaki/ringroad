# Another tool

The team doesn't depend on the tools that have a page. It needs few things from each side, and most products have them under another name.

## What the bots' tool needs

| It needs | Because | If it can't |
|---|---|---|
| Chats that stay, one for each lead | The person comes back to the same colleague tomorrow | One assistant can wear all the hats, with a thread for each: `chatgpt-dots.md` shows how |
| To read files in one folder that all of them share | The sheets, the tickets and the log are the team's memory | A desk: one coding session that reads the folder for them, as in `claude-duet.md` |
| To run one command, `node` | The bridge | The same desk |
| A clock | The sweep | A scheduled job of the computer's runs `sweep --gate`, and calls the tool only when it says `true` |
| A place for standing instructions | Who each one is | One rule in its memory: read this file every time |
| A way in for a program, or a webhook | What comes up reaches the chief at once | `"wake": "log"`: the question waits for the next sweep |

## What the coding tool needs

| It needs | Because | If it can't |
|---|---|---|
| A session for each piece of work, in a worktree or a machine of its own | Two tickets don't step on each other | One ticket at a time |
| To go on with a session later | An answer from the chief, a change asked for in review | Start a new one with the ticket and the link: the bot is its files |
| A second session, or a subagent, that starts clean | Whoever builds doesn't approve | A new session of its own, started by hand |
| A mode that looks at risky actions without asking about each one | Nobody is there to answer | A machine of its own, where nothing can be broken |
| To be started by a command | The bridge does it | `"start": "chief"`: the bridge writes the message, and whoever can starts the session |

## How to go about it

1. Name both tools in `team.json`, with short names of your own. The bridge treats a name it doesn't know as a tool that it can't start and can't reach. It writes the messages, and the chief passes them on. Set `"wake": "log"`, or `"webhook"` if there is one that takes a bearer token.
2. Read the tool's own documentation for what stands in the left column. Put what you find in the engineering sheet, under "How we work here", so that nobody has to look for it twice.
3. Prove it as in `../bridge.md`, one step at a time, and tell the person that they are the first.

When the tool has a command line and the bridge could do more for it, `scripts/bridge/tools/README.md` says how to teach it. That is one file, and it is worth [a pull request](https://github.com/PedroMiyasaki/ringroad/blob/main/CONTRIBUTING.md).
