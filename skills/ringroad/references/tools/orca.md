# Orca, for the code

[Orca](https://orca.dev) is a desktop app that runs coding agents in worktrees. Every repo gets a bot that stays: an engineer with a chat and a memory, who starts builders and verifiers and brings the person a proven pull request. Its name in `team.json` is `orca`.

**Tried.** An earlier version of this team did real work on Orca in December 2026. The setup was then run many times in a lab, on Windows, with real bots and scripts and a stand-in for the app. **Not tried yet:** this version with the real app from start to finish, and macOS or Linux.

## Calling Orca

`check` prints where its command line is. It is often not on PATH, so use that full path. This page writes it `orca`.

- `orca <command> --help` and `orca skills get orca-cli` answer even with the app closed. When they disagree with this page, they are right.
- With `--json`, every answer is `{"ok": true, "result": {...}}` or `{"ok": false, "error": {"code", "message"}}`.
- `runtime_unavailable` means that the app is closed. Open it with `node "<skill>/scripts/bridge" open --tools <bots' tool>+orca`, which returns when Orca answers. Don't use `orca open`: that hands the app your own environment, and every coding session in it would then work through the bots' tool, with its model connection and its GitHub sign-in instead of the person's.
- `runtime_access_denied` means that your own access is too narrow. Only the person widens it, in the settings of the bots' tool. The chief needs that access too, because it runs the bridge.
- Text longer than a line goes in a file.

## Look first

`orca repo list --json` and `orca bot list --json`: which repos Orca knows, and which bots are there.

## Make the repo bots

### 1. The repos

For each repo of the company that Orca doesn't know: `orca repo add --path "<full path>" --json`. Then `orca repo set-base-ref --repo id:<id> --ref origin/<default branch> --json`, so that a new worktree starts from what was pushed and not from an old local branch. A repo with no remote keeps its local branch, and its work ends at a branch instead of a pull request.

This only tells Orca about the repo. Its files stay as they are.

### 2. The bots, which only the person can create

You prepare everything, and the last click is theirs. Never press it for them, not with a tool that controls the screen either. A folder made by hand under `~/.orca/bots` is not a bot.

Each bot needs two things:

- **Name:** `<company>-<repo>`, lowercase with hyphens, up to 40 characters. A repo that is already called `acme-api` gives `acme-api`, not `acme-acme-api`. A thin team has a single `<company>-eng`.
- **Purpose:** one sentence in the person's language, up to 120 characters, with no quotes or apostrophes. It becomes the first line of the bot's SOUL.md, and Orca shows it wherever the bot is listed. *I lead engineering on acme-api for Acme: tickets come in, proven pull requests go out.*

**There is an Orca bot you can ask.** Prefer one of this company's, then the person's general one. Never use another company's, or one that is paused. Write the request to `<company folder>/setup/offers.md`:

> Ana asked me to set up the Orca side of Acme. Please put these proposals in this chat by running the commands below, exactly as they are, and then stop. Don't start any other work.
>
> ```
> orca bot create --offer --name acme-api --agent opencode2 --model claude-agent/opus --effort max --purpose 'I lead engineering on acme-api for Acme: tickets come in, proven pull requests go out.'
> orca bot create --offer --name acme-web --agent opencode2 --model claude-agent/opus --effort max --purpose 'I lead engineering on acme-web for Acme: tickets come in, proven pull requests go out.'
> ```

Send it with `node "<company folder>/bridge" across <that bot> --from <your name> --file "<company folder>/setup/offers.md" --wait 300`. Each command puts a card in that bot's chat, and nothing exists until the person presses **Create bot** on it. With the app open, `orca open --new-window --bot <that bot>` brings the chat to the front when it is time for the clicks.

**There is none yet.** The person makes the first one by hand. Make it a real bot of this company, not a throwaway, and give them the clicks with both texts ready to paste:

1. In Orca's sidebar: **Bots**, **+**, **New bot**, **Start from scratch**. If there is no Bots section: Settings, Bots, **Enable bots**.
2. Name: `acme-api`. In the box "Who it is and what it does": the purpose sentence.
3. The line that says where it runs should show this computer and the right agent. **Change**, if it doesn't.
4. **Create**.

Then set its model with `orca bot set --bot acme-api --model <model> --effort <effort>`. If Orca says that it can't confirm the effort, run it again a few seconds later. Write its texts, as below, and ask it for the cards of the others.

**The agent and the model** are the person's choice. `check` lists the agents this computer has. The example runs on OpenCode, which Orca calls `opencode2` for a bot, with the person's Claude account. The card shows the model too, so they can change it there.

### 3. Their texts, before their first message

A bot's home is `~/.orca/bots/<bot name>/`. While you wait for the clicks, fill `assets/templates/repo-bot.md` for each bot into `<company folder>/setup/`. Put the texts in place as soon as `orca bot list --json` shows the bot. If the person typed another name, that is its name now: use it in its texts, in `team.json` and in the chief's instructions.

Do this before the bot gets its first message. A new bot only greets. In its first run it writes SOUL.md by itself, from whatever it was told. If SOUL.md is already complete, there is nothing left to improvise.

- **SOUL.md:** replace the file with the template, down to the end of `## Never`. The first paragraph is the purpose sentence. Keep the headings `## How I work` and `## Never`, whatever the language, because Orca's own instructions refer to them. Of the lines on going live, keep the one that is true of this repo.
- **MEMORY.md:** Orca made it, with a title and one line of explanation. The dated lines of `## What I know` go under them, without that heading. Add `id:<id>` to the line about the repo, as `orca repo list` shows it. Never delete a line of this file by hand, because Orca puts it back: `orca bot memory forget --bot <name> --fact "<its words>"` takes it out.
- **AGENTS.md, CLAUDE.md, bot.json:** Orca writes these. Leave them.

The line on how a builder and a verifier start, for `## How I work`:

> Every builder and verifier here runs on `claude-agent/opus` at `max`, this setup's standard, so I always name both. Orca takes a worker's model only in a worktree that exists, so starting one takes two commands. First `orca worktree create --repo id:<id> --name SHORT-NAME --json`. Then, with the whole id it printed, path included: `orca orchestration worker-start --worktree 'id:WORKTREE' --agent opencode --model claude-agent/opus --effort max --spec-file FILE --json`.

And the end of the line on stopping at a proven pull request:

> I keep `orca automations watch-pr <owner/repo>#NUMBER --bot <company>-<repo> --for 72h` on it until it is merged or closed. It wakes me once, for a review, a comment, a check that ended or the merge. So I set it again each time.

A bot with no repo yet gets `REPO` for the id. In a repo with no remote, or without `gh`, say branch where the template says pull request, and leave `watch-pr` out.

If the person was faster than you and has already talked to the bot, merge: keep what it wrote about them, and add what is missing.

**Check it:** read both files back, find no `<` left in them except in the line that Orca wrote itself (`memory/<topic>.md`), and see the purpose sentence as `specialty` in `orca bot list --json`.

## A piece of work

The bridge puts the ticket in the bot's chat, and the bot starts a builder and then a verifier, each in a fresh worktree.

- **The worker's agent is `opencode`** even when the bot itself is `opencode2`. It is the same program, and Orca takes a worker's model only under the first name.
- **Always name a model.** Without one, OpenCode starts on whatever was used last. Orca's own guide tells bots to name a model only when they were told to, which is why the text calls this one the setup's standard. When the person prefers another, it goes in that line. `orca agent models --agent opencode --json` lists them.
- **OpenCode needs one setting** before the first of these bots starts. Without it, an `opencode` command that somebody types can start a second copy of a bot: [When a bot runs on OpenCode too](opencode.md#when-a-bot-runs-on-opencode-too).
- **The spec is all a worker sees:** pstack's opening lines, the goal, the whole ticket, what counts as proof, what may change.
- **A worktree's id ends with its path,** so it goes in quotes, whole.

## Where ready shows

Under **Needs you**, or only in the bot's chat, as the person has it set: the bot's settings, **Track tasks and questions**.

## What runs without asking

New bots start in **Full access**. They run commands and edit files on that computer without stopping to ask. The plan of step 4 says so. It changes in the bot's settings, Permissions. With Ask for approval, every line that goes through the bridge waits for a click too.

## The review and the merge

`watch-pr` wakes the bot at the first thing that happens to the pull request: a review, a comment, a check that ended, a conflict, the merge. Then it is gone, so the bot sets it again until the pull request is closed. Without `--for`, it gives up after two hours and wakes the bot for nothing.

It needs GitHub connected in Orca, which the bot sees with `orca bot connectors` from its own chat. Connecting it is a sign-in, so it is the person's. Without it, the bot learns of a review or a merge from the person, or from the chief's sweep.

## What Orca does by itself

This goes in the engineering sheet, under "The bots here".

| What | What it means | Where to change it |
|---|---|---|
| **Look around**, every 4 hours on weekdays, 8 AM to 8 PM | A run that only reads and suggests next steps. It spends the person's plan | The bot's settings |
| **Memory upkeep**, at night after a day with chats | Tidies MEMORY.md. It spends a little of the plan | The bot's settings |
| On Windows, bots stop when Orca closes | On macOS and Linux their chats go on | Keep Orca open. Settings, Agents, **Keep computer awake** |
| Only the person can ask the bots | Work reaches them from the person, in their chat, or through the chief, which acts for the person | The bot's settings, **Who can ask**, only for people they would trust at their keyboard |

## Better later than now

These touch the repo or are a matter of taste. Offer them at the hand-over, and don't slip them into the setup.

- **`orca.yaml`** in each repo, with a script that prepares a new worktree. It changes the repo, so it is a good first ticket. Orca skips a new script until the person approves it once.
- **The company's own keys,** typed by the person in Orca: Project Settings, **Secrets & environment**. The workers of that project get them, and nothing lands in a `.env`. It is also the way to have two companies with two GitHub accounts on one computer: a `GH_TOKEN` there wins over the computer's sign-in. The bot's own chat isn't inside the project, so let a worker prove it, with `gh auth status` and a push to a branch.
- **A Multi-Repo Project** for repos that change together. Made in the app.

## On another computer

1. The person pairs the two. There: Settings, Remote Orca Servers, **Share**, Another device, the private (Tailscale) address, **Create link**. Here: Settings, Remote Orca Servers, **Add server**, paste the link, give it a name. That link opens the computer like a password does, so it goes from one Orca window to the other, never through a chat.
2. `orca environment list --json` shows the name. It goes in `elsewhere.computer`, and the bridge then adds `--environment <name>` by itself. In the commands you run, you add it.
3. A bot on this computer that offers one for the other adds `--on <name>`.
4. You can't write files there. Send each bot its texts in a message, say that the person wants them saved as they are in its SOUL.md and MEMORY.md, and ask it to show you the first lines.

The rest is in `../two-computers.md`.

## When you can't do all of it

Orca isn't installed, or the person will click later: finish the bots' side. Leave the Orca half ready in `setup/`: `offers.md`, each bot's texts, and the clicks above with this company's names in them. Leave the boxes unticked in the sheet. The same request, run again, goes on from there.

## Taking it down

Workers end with their work. The person deletes the bots in Orca, under Bots, and that removes their homes too, so what is worth keeping from MEMORY.md is saved first. Repos and worktrees stay.
