# After the setup

A company keeps changing: a repo arrives, a new line of work starts, one day it closes. If the chief has this skill too, all of this can be asked in its own chat.

- **Start from today's script.** The company folder holds a copy. `node "<skill>/scripts/bridge" init "<company folder>"` brings it up to date and leaves `team.json`, the log, the sheets and the playbook alone. If the playbook differs from the skill's, `init` says so: look at the difference before you replace it, because it may have been adapted to this company.
- **The bots own their instructions** from the hand-over on. Update the sheets, tell each bot what changed, and let it correct its own text. Then look whether it did. If it didn't, correct it yourself, with the person's yes.
- **End with a hand-over,** as in step 10 of `SKILL.md`, cut down to what changed. A check ends with its table instead.

## Teaching the team something about the company

A word that gets mixed up, a rule that changed, a decision with its reason, a lesson that cost something: whoever hears it from the person writes it down once, and every bot learns it.

1. Is it for everyone? `reading-context.md`, "What everyone there knows", has the question to ask. What only one area or one repo needs goes in that sheet, and the rest of this isn't needed.
2. Change the line in `company.md`, between the two marks. Past seven lines, one that nobody gets wrong any more leaves the list.
3. `node "<company folder>/bridge" check` names every bot that doesn't have it yet. Each one changes its own text, after one message with the new line word for word, and the old one it replaces. The bots that run as sessions of a coding tool have their text in the company folder, so correct it there.
4. Run `check` again. Builders and verifiers need nothing: the bridge gives them the lines as they stand.

How work goes there changes too: a new state in the tracker, another release day, a colleague who now reviews. That goes in the engineering sheet, "How work goes here", and to the bots whose text says otherwise.

## Adding a repo

1. Scan it, read what the scan points at, and look for a contract with the repos that are already there (`reading-context.md`).
2. Tell the person in two lines what will exist and how many clicks it takes, and go on.
3. Write it in the engineering sheet: the repo, its bot, how it goes live and, if there is one, the contract. Add the bot to `repos` in `team.json`.
4. "Make the repo bots" in the coding tool's page, for the new bot only. What everyone knows goes in its text too.
5. Say hello to it, as in `bridge.md`, "Proving it".
6. The chief's instructions name the repo bots, so the new one goes in there. If you aren't the chief, send it that in one message. The bot on the other side of a contract hears about it over the bridge.

The first repo of a thin team needs no new bot. `<company>-eng` becomes its owner: write the repo in the engineering sheet, put its path in `team.json`, and send the bot the facts so that it puts them in its text. The second repo is the one that brings a bot.

## Adding an area

A new line of work that the person answers for gets its lead, however small it starts. `reading-context.md`, "Which areas are there?", says what counts as one.

1. Tell the person in two lines who will exist and what it covers, and go on.
2. Its folder with `area.md`, its line in the table of `company.md`, its entry in `areas` of `team.json`.
3. "Make the bots" in the page of the bots' tool, for that bot only.
4. If part of the work was with another lead or with the chief, that one moves its open points and its files to the new folder and takes them out of its own sheet.
5. The chief's instructions name the leads, so the new one goes in there, and in those of a colleague it will work with. One message to each of them, and nobody else needs to know.

## Changing a tool

Both sides can change without starting over, because the company is in its folder and not in a tool.

1. Read the page of the new tool, and show the person what will be made there and what stays behind in the old one.
2. The bots' instructions move first. Each page says where its tool reads them.
3. Change the name in `tools` of `team.json`, run `init` and `check`, and prove the bridge again.
4. What the old tool still holds goes when the person says so: chats, routines, sign-ins, webhooks.

Work that is under way ends in the old tool, or its ticket says where its branch is.

## Routines, when there is something to watch

A bot speaks only when somebody writes to it or a routine of its own runs. A team starts with the sweep, and with one or two more when the context asks for them. Create one only when the context names both a source and a way in: a health address, a log the chief can read, a calendar, a system the bot can open, a page to follow. What comes back on fixed dates has both when the dates are in a file or a sheet, and is the first thing worth it: a renewal, a review, a weekly summary, an invoice. The lead of that area gets one routine for all of its dates. The plan names it, a routine the plan didn't have waits for the person's word, and what stays without one goes under Ideas.

- **The instruction** is for a reader who can't see the chat: where to look, with what, what counts as news, whom to tell. Let it keep the last state in a small file and speak when that changes. Otherwise it ends silently, the way that tool does it.
- **What the person has to read goes whole in the run's last message:** the draft itself, and not the news that there is one. The note in the small file comes before it, because that message ends the run. Write this in the instruction.
- **How often:** every run that reaches a model spends the person's plan, so once an hour or less is enough for most. When minutes matter, put a script in front of it, where the tool allows that.
- **Try it before you turn it on.** While the source is healthy, a test proves only the quiet path. Try the alarm too, for instance with an address that fails. Then read the last message as the person would, and turn the routine on only if it was enough. A status such as `succeeded` says only that the run ended.
- **No good test?** It stays off, nobody may count on it, and the hand-over says that it is off and who turns it on.
- **Once it is on,** its owner's instructions say so, with the file it keeps. Where a routine and the chat are two sessions, both would tell the person the same thing without that line.
- **The source needs a key:** ask for one that can only read, when that is enough, and through the tool's own way of keeping keys.
- **The source can call an address,** as many trackers and monitors do. Then something happening wakes the bot, not the clock.

## Checking a team

1. `node "<company folder>/bridge" check`, then `sweep --all`. The first looks at the computer, at pstack, at each area's folder and at the bots' instructions. The second shows everything that stands still.
2. Hold the sheets against reality:
   - **The person's job, and how work goes.** Do they answer for something new? Do the stages in the engineering sheet still say who decides, who reviews and when it ships?
   - **What everyone knows.** Is each line still true? Did two bots get the same thing wrong? Then a line is missing.
   - **Areas.** Does one lead carry work that became an area of its own? Has another had nothing in a month?
   - **Bots and routines:** still there, still on, still on the model that was agreed?
   - **Repos and contracts.** `scan-repos.mjs` reads the local copies, and `lastFetch` says how old they are. `git fetch` renews them without touching anybody's files. Look above all at what a merge sets off now.
   - **Who talks to whom.** Count the lines of `log.md` that have a `>` in them, in each direction. More should come down than go up. If the chief gets progress, some text still asks for it: correct that text.
   - **What was left open:** boxes, assumptions, ideas that wait for a yes.
3. Read each bot's instructions for things that stopped being true.
4. Correct what is yours and can be undone. Then answer with one small table: what, how it stands, what to do. What waits for the person comes first. If a bot has had no work in a month, offer to retire it. If `check` dates pstack more than a month back, offer a newer one.

## Bringing a team up to date

- **The bridge:** `init`, as at the top of this page.
- **pstack:** `node "<skill>/scripts/bridge" update-pstack`. A copy that was downloaded stays as it was that day until the person says yes to a newer one, because the engineering bots do what it says. The command prints what changed: tell the person in a line or two. If it can't be done, it says why, and the bots go on with the copy they have. With the two tools on two computers, run it on both.

## Closing a company

Show the person what will go, what stays, and what stops with it: an alarm nobody will hear any more, a ticket half done. Nothing goes before the yes. Then:

1. **Save first.** What is worth keeping from the bots' own memory goes to the folder of its area. Ask the lead of each area what else it holds, and what is still promised to someone outside, and wait for the answers.
2. The routines, then the bots, the way each tool's page says under "Taking it down". What only the person can delete goes on one list. If you are the chief yourself, you go last, by the person's hand.
3. **Close the sheet:** the date, what was kept and where, and what only the person can still end, such as keys to hand over, renewals and sign-ins. A ticket that never finished is logged as `dropped`, with where its branch or pull request is.
4. Remove `bridge/` and `team.json`, since nobody is left at either end, and keep `log.md`.

End with what is gone, what stayed and where, and what still waits for the person. The company folder, the repos and the worktrees stay where they are unless the person names them too. pstack stays as well.
