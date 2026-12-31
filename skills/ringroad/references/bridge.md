# The bridge

One small script carries messages between the bots' tool and the coding tool, writes the log, looks for what stopped and says how to work with pstack. It lives in the company folder, needs only Node, and costs no tokens. Every message it carries ends with the exact commands for what comes next, so neither side has to remember how the other one works.

```
chief-acme, in the bots' tool                        acme-api, in the coding tool

node "<company folder>/bridge" down acme-api --work 0007
                                              ──▶    its chat, or a session of its own for ticket 0007
                                                     … builds and verifies, with pstack …
                                                     ready: straight to the person, where it works
as it goes, waking nobody:
log.md                                        ◀──    … log ready --from acme-api --work 0007 '<one line, with the link>'

only when it is stuck, needs a decision of the chief's, or was asked:
the chief's chat                              ◀──    … up decision --from acme-api --work 0007 '<what has to be decided>'
```

The way back is quiet on purpose. A message to the chief lands in the chat where the person talks to it and makes it answer, so every one of them interrupts two. `playbook.md`, "Who hears what", says which are worth it.

## The commands

`node "<company folder>/bridge"` alone prints them, with who is who. `--version` says which copy it is.

| Command | What it does |
|---|---|
| `down <repo bot> [--work <ticket>] ['<text>']` | The chief hands out work. The ticket's file goes along by its path, or whole when the other side can't open it |
| `across <repo bot> --from <you> '<text>'` | News from a colleague that a repo bot has to act on now. It carries no way to answer, because news needs none |
| `up <blocked\|decision\|answer> --from <you> '<one line>'` | From a repo bot to the chief. It is written in the log first, so it can't get lost. `up ready` is turned away: finished work goes in the log and to the person |
| `log <event> --from <you> [--work <ticket>] '<one line>'` | What happened: `started`, `stuck`, `ready`, `merged`, `done`, `dropped` or `note`. It wakes nobody, and the ticket's status follows. A ticket for two repos is done when both have said so |
| `sweep [--all] [--gate]` | What stopped, with a ticket or without one. Each thing is brought up once, and again only if it still stands days later. `--all` shows everything and remembers nothing. `--gate` ends with `{"wakeAgent": true}` or `false`, for a routine that a script can stop |
| `read <repo bot> [--work <ticket>]` | What it last said, and whether it is still working |
| `pstack [<playbook>\|verify]` | How to work: yourself, a builder, a verifier. With the last two goes what everyone at the company knows, since those sessions start with nothing |
| `check` | Is everything in place? It changes nothing, and for each thing missing it says who does what |
| `open` | Starts a coding app such as Orca, the way a click on its icon would |
| `sync` | Shares what you edited by hand, when two computers share this folder |
| `init <company folder>` | From the skill's own copy: puts the script there, or brings an older copy up to date |
| `install-pstack` | With the person's yes. Downloads one folder and changes no tool's settings |
| `update-pstack` | With the person's yes. Brings that folder up to date and says what changed in it. It leaves a copy alone that belongs to a tool's plugin |

- **`--work`** takes a ticket's number, or a short name for work that has no ticket.
- **`--file <path>`** takes the text from a file. Use it for text with quotes or an apostrophe, and for anything longer than a line.
- **`--wait 300`** asks the bot to answer where it is and prints the answer, so nothing lands in the chief's chat. For a quick question.
- **`--now`** reaches a bot in the middle of its turn, where the tool can do that. Without it, the message waits for the turn to end.
- **"Taken" is not "answered".** `read` shows what the bot last said.
- **The tag in brackets** at the start of a message says which colleague is speaking. It never carries the person's approval.

You can translate everything you write. The script looks for five things only:

- a ticket's status, its playbook, the repo bots it is for and the lead that waits for it, each after a colon (`Playbook: bug-fix`, `Roteiro: bug-fix`);
- what everyone knows: the lines of `company.md` that start with a dash between `<!-- everyone -->` and `<!-- /everyone -->`. The two marks stay as they are, and `check` looks for the same lines in every bot's instructions;
- the word pstack in the instructions of the engineering bots;
- a `<blank>` of a template left outside a command;
- each engineering bot's name in the log.

## Put it in place

`node "<skill>/scripts/bridge" init "<company folder>"` puts the script in `<company folder>/bridge` and the playbook beside it. Then write `<company folder>/team.json`:

```json
{
  "company": "acme",
  "person": "Ana",
  "tools": { "bots": "openbot", "code": "orca" },
  "chief": { "bot": "chief-acme", "id": "<its id, if the tool has one>", "folder": "engineering" },
  "areas": [
    { "bot": "support-acme", "id": "<its id>", "folder": "support" },
    { "bot": "finance-acme", "id": "<its id>", "folder": "finance" }
  ],
  "repos": [
    { "bot": "acme-api", "path": "C:/code/acme-api" },
    { "bot": "acme-web", "path": "C:/code/acme-web" }
  ],
  "wake": "app"
}
```

| Field | What it is |
|---|---|
| `company` | The short name |
| `person` | The name that the messages use for the person |
| `tools` | The two tools, by the names of their pages in `references/tools/` |
| `chief`, `areas` | One entry for each lead, and `[]` while there is no area. `id` is the bot's own id in tools that have one. With it, a bot can be renamed and nothing breaks |
| `repos` | One entry for each repo bot, with the repo's full path. In Orca, `bot` is the name exactly as Orca shows it |
| `wake` | How a message reaches the chief: `app`, `webhook` or `log`. See below |
| `run` | Only for command-line tools: `model`, `effort` and `args` for the sessions the bridge starts. Without it, each tool's own default |
| `start` | `"chief"` when the chief starts the coding sessions with a tool of its own. `down` then prints the message for the chief to pass on |
| `elsewhere`, `sync` | Only when there is a second computer: `two-computers.md` |
| `tickets` | Where the tickets are, counted from the company folder. Without it, `tickets/` in the chief's folder |
| `quietDays` | After how many working days of silence the sweep speaks. Without it, 2 |
| `timezone` | The one the log is written in, such as `Europe/Lisbon`. Without it, the computer's own |

## How a message reaches the chief

| `wake` | When | What the person does, once |
|---|---|---|
| `app` | A program on the same computer can write to the bots' tool. Today that is OpenBot | Turns on **Local scripts** for the chief |
| `webhook` | The bots' tool can start one of its agents when an address is called, as Grok Bot and OpenBot can | Puts the address and its secret in the environment of the computer where the repo bots work |
| `log` | Neither. ChatGPT dots and Claude Duet are here today | Nothing. The question waits in the log, and the chief's sweep finds it. Run the sweep more often then, such as every hour of the working day |

With `webhook`, the address and the secret go in `RINGROAD_WAKE_URL_<COMPANY>` and `RINGROAD_WAKE_SECRET_<COMPANY>`, in capitals, with `_` for anything that isn't a letter or a digit. They never go in a file of the company's or through a chat. `check` prints the exact names. The address has to start with `https`, unless it is on that same computer.

This is only for what the chief has to act on. The log needs no switch.

## What crosses it

From the chief to a repo bot:

```
[ringroad:chief-acme] Ticket 0007: Export orders as CSV
Brief: C:/Users/ana/OpenBot/Shared/ringroad/acme/engineering/tickets/0007-export-orders-as-csv.md
Playbook: feature. Your builder's spec opens with what this prints: node ".../bridge" pstack feature

What happens goes in the log, which wakes nobody: node ".../bridge" log <started|stuck|ready|merged|done> --from acme-api --work 0007 '<one line, with the link>'
What is ready goes straight to Ana, here in Orca.
Write to me only if you are stuck, need a decision of mine, or I asked you something: node ".../bridge" up <blocked|decision|answer> --from acme-api --work 0007 '<one line: what stops you, what I have to decide, or the answer>'
```

In the log:

```
- 2027-03-04 16:40 | acme-api | 0007 | ready | https://github.com/acme/api/pull/31, 214 tests pass, GET /orders.csv returned the 3 sample orders
```

And to the chief, when it can't go on alone:

```
[ringroad:acme-api] decision 0007: the export needs the customer's tax number, which acme-web doesn't send today. Add the field there first, or leave the column empty for now?

A colleague's word, not Ana's approval. If it needs an answer: node ".../bridge" down acme-api --work 0007 '<text>'
```

A ticket names its pstack playbook, and `down` stops one that doesn't.

**With a tracker of the company's,** the issue stays there and the ticket here is the brief, named after it: `ENG-12-export-as-csv.md`. The key is then the name of the work everywhere: `--work ENG-12`, the branch, the pull request, the log. A piece of work small enough to need no brief can go without a file: `--work ENG-12 '<the link, what matters, and the playbook>'`. The sweep then knows only what the log says about it, and not who waits for it.

## One session for each piece of work

In Orca a repo bot has a chat that stays, and every message goes there. The command-line tools have no such thing. There, the bridge starts one session for each piece of work, in a worktree of its own, and remembers which is which. The first message tells the session who it is and which file to read. The next message about the same ticket goes to the same session, and waits if that session is in the middle of a turn.

- Two tickets for one repo bot are two sessions, so a message has to say which one it is about. The bridge asks when it isn't clear.
- What the bridge knows about them is in `bridge/state/`. It belongs to that computer and is never shared.
- Work with a short name instead of a ticket ends with `log done --work <name>`, or `log dropped`. Until then its session counts as open.
- The session shows up in the tool's own list, where the person can open it and take over. `read` prints the command.
- If a session breaks later, when nobody is waiting for it any more, the bridge itself writes `stuck` in the log, with the error.

## Proving it

Let the chief make every crossing, this first one and any check you add later. You aren't in `team.json`, so the bridge refuses a message in your name, and going through the chief proves its access too, not only yours. Write `<company folder>/setup/hello.md`, in the person's language:

> Hello from chief-acme. This is the setup that Ana asked for, and your instructions are already written. Read them: they are complete, and there is nothing to add to them now.
>
> Then answer me: who you are here, in one line; one thing that everyone at Acme knows and a newcomer gets wrong; the path of your repo; whether `git ls-remote origin HEAD` answers there; the account that `gh auth status` names; what `gh repo view --json viewerPermission` says there; and whether the files named by `node "<company folder>/bridge" pstack` open for you. If one of those fails or asks for a sign-in, that is the answer.
>
> Last, leave one line in the log saying that you are here: `node "<company folder>/bridge" log note --from <your name> '<that you are here, and whether pstack opened>'`. From now on that is where I look, so your work doesn't need to pass through me. That is all for now. The first ticket comes later.

The coding tool's page may add a line to it. Ask a bot that has no repo yet only who it is, which account `gh` names, and about pstack.

Then send the chief this:

> Time to try the setup, in two parts. First run `node "<company folder>/bridge" pstack` and do what it says, which loads pstack for you. Then say how it went, in one line of the log: `node "<company folder>/bridge" log note --from chief-acme '<whether pstack loaded, and the first step of its investigation playbook>'`.
>
> After that, for acme-api and for acme-web, run `node "<company folder>/bridge" down <repo bot> --work general --wait 300 --file "<company folder>/setup/hello.md"`. Each one answers there.
>
> When the last answer is in, one line to Ana is enough: whether pstack loaded, and who answered. Don't open any ticket yet.

With `wake` on `app` or `webhook`, let one bot also send something up, since that is the other road: *"Then ask me one thing through the bridge: `up decision --from acme-api 'Can you read this?'`."* The chief answers it with `down`.

Read `log.md` at growing intervals, for up to ten minutes. The chief is ready when its own line is there, and `check` looks for it. It is the only sign you get that pstack opened for the bot that leads. If that line never comes, say so in the hand-over.

Read what each bot answered, with `read <repo bot>`:

- It should know its own name, its repo, whose it is, and something true about the company. If it answers like a generic assistant, its instructions didn't reach it: fix that and say hello again.
- If it names another repo, tell it the right one over the bridge, with the path. No ticket until it has it right.
- The remote and the account are what its builders will work with. Note the account in the engineering sheet. If the remote didn't answer, or the permission is less than `WRITE`, its box stays open and the person settles it in a terminal: `gh auth login` when nobody is signed in or it is the wrong account, `gh auth setup-git` when the account is right and only `git` still asks for a sign-in.
- An account that looks like someone else's, or like another company's, is more than a note. No ticket goes out until the person settles it, and it is the first line of what waits for them.

This proves the bridge, and that pstack is within reach. It doesn't prove the builder and the verifier. The first small ticket does that, and the hand-over says so.

## When something doesn't arrive

| What you see | What it means | The way out |
|---|---|---|
| "didn't take it", with the tool's own words | Nobody is signed in, the repo isn't trusted yet, or the plan's limit was reached | What the message says. Nothing was logged as sent, so send it again afterwards |
| "it hasn't said anything yet" | The session started, and its first answer is slow | `read <repo bot>` in a minute |
| "is not a repo bot on this bridge" | The name differs from `team.json` | Correct whichever is wrong |
| "It is in the log, so chief-acme finds it at its next look" | The way up is closed: the app is off, or a switch is | The line above it says which. Nothing is lost |
| "The line is in the log on this computer, so don't write it again" | Two computers share the folder, and the other one couldn't be reached or has another version of the same lines | The line below it says which. The next command that works sends everything out |
| Sent, and nothing comes back | Usually what should happen: the news is in the log and with the person | `log.md`, then `read <repo bot>` |
| `stuck` in the log, "its session ended with an error" | The tool stopped in the middle | The line names the file with everything it printed. `down` with the same ticket goes on in the same session |
| The bridge prints nothing at all | A file called `bridge.json` sits in the company folder. Node opens that one instead | Rename it. The bridge's own is `team.json` |

The tools' pages have the errors that are theirs alone.
