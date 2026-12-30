# <Company>

<What it does, for whom, and what matters most right now. Two or three lines.>

The company's sheet, for all of <Company>'s bots: what everybody needs, and nothing that belongs to a single area. The chief sees that it stays whole. When something here stops being true, change the line. Drop what stays empty.

## People

| Who | Decides, does, may ask for | How to reach |
|---|---|---|
| <Person> | Product, architecture, merge, <deploy>, what goes outside. May ask any bot for anything | Each bot's own chat, in <bots' tool> and in <coding tool> |

## Areas

Each lead runs its area to the end and answers <Person> directly. The chief leads engineering and hands out what crosses areas.

| Area | Lead | Covers | Folder |
|---|---|---|---|
| Engineering | `chief-<company>` | Priorities, what crosses repos, tickets, production | `<engineering>/` |
| <area> | `<area>-<company>` | <what is in it> | `<area>/` |

Under engineering, in <coding tool>, one bot for each repo: `<company>-<repo>` (<repo>), `<company>-<repo>` (<repo>).

## Rules of the house

- <What the person said nobody does without them, in their words.>
- <Any other rule that holds for everyone.>
- Work comes down. Little goes up. The rest is written. A bot writes to the chief only when it is stuck or needs a decision, and to a colleague only when that colleague has to act on something now. What is ready goes straight to <Person>.
- Runs on: <which account and which model, on each side, and whether both spend the same plan>.
- On a clock: <each routine, in one line: who, when, and that it speaks only if <Person> has to act>.

What happened: `log.md` beside this file, one line per event, written by whoever did it.

## Decisions and assumptions

What touches one area is in that area's sheet.

- <YYYY-MM-DD> <Person>: <decision>.
- <YYYY-MM-DD> Assumed: <what, and from what>. Correct it if it is wrong.

## Ideas

Proposals waiting for <Person>. One that gets a yes becomes a ticket, or work for the lead of its area.

- <idea, and what in the context suggested it>

## Setup

Where the setup stands and, if it stopped, what it waits for. A later run picks up from here.

- [ ] Plan shown to <Person>, and the yes: <YYYY-MM-DD>
- [ ] pstack in place
- [ ] The bridge, `team.json`, and a folder and a sheet for each area
- [ ] The bots: the chief, and one lead for each business area
- [ ] The repo bots, each with its instructions <or: no repo yet, which holds nothing back>
- [ ] The way up to the chief: <which switch, and that only <Person> can turn it on> <or: the log, which needs none>
- [ ] The chief has loaded pstack, and says so in the log
- [ ] The bridge proven with every repo bot, and a line from each in the log
- [ ] Every repo bot reaches pstack and its remote, with an account that can open pull requests <or: no remote yet>
- [ ] The sweep on, <when> <or: waits for the first repo>
- [ ] `check` calls nothing MISSING
- [ ] First job handed to its owner: <what, and to whom> <or: none in the plan>
- [ ] Hand-over done, `setup/` removed
