# <Company>

<What it does, for whom, how big it is, and what matters most right now. Two or three lines.>

The company's sheet, for all of <Company>'s bots: what everybody needs, and nothing that belongs to a single area. The chief sees that it stays whole. When something here stops being true, change the line. Drop what stays empty.

## What everyone here knows

Every bot has these lines in its own instructions, and a builder and a verifier get them with their work. When one changes, change it here and tell the bots: `check` names whoever still has the old one.

<!-- everyone -->
- <Four to seven lines, one fact in each, with its reason: a word that means something particular here; a rule that never bends; a decision that stands; what went wrong once, and what is done since; what is sensitive, and where it must not go.>
<!-- /everyone -->

## People

| Who | Their job here, and what they decide | How to reach them |
|---|---|---|
| <Person> | <Title. What they answer for, and to whom. What they decide alone, what with somebody else, and what isn't theirs.> | Each bot's own chat, in <bots' tool> and in <coding tool> |
| <A colleague> | <What they do and decide.> | Through <Person> |

This team works for <Person>. It can do what <Person> can, never more.

## Areas

Each lead runs its area to the end and answers <Person> directly. The chief leads engineering and hands out what crosses areas.

| Area | Lead | Covers | Folder |
|---|---|---|---|
| Engineering | `chief-<company>` | From an idea to something seen working: designs, what crosses repos, tickets, production | `<engineering>/` |
| <area> | `<area>-<company>` | <what is in it> | `<area>/` |

Under engineering, in <coding tool>, one bot for each repo: `<company>-<repo>` (<repo>), `<company>-<repo>` (<repo>).

## Systems

| System | What is in it, and who writes there | Can the bots reach it |
|---|---|---|
| <The tracker, and the project in it> | <Every piece of engineering work, and its states. Who opens, moves and closes.> | <Which bot reads or writes, or: not yet. <Person> connects it, and until then pastes what matters> |
| <Documents, chat, the support desk, monitoring> | <...> | <...> |

## Rules of the house

- <What the person said nobody does without them, in their words.>
- <Any other rule that holds for everyone.>
- Work comes down. Little goes up. The rest is written. A bot writes to the chief only when it is stuck or needs a decision, and to a colleague only when that colleague has to act on something now. What is ready goes straight to <Person>.
- Runs on: <which account and which model, on each side, and whether both spend the same plan>.
- On a clock: <each routine, in one line: who, when, and that it speaks only if <Person> has to act>.

What happened: `log.md` beside this file, one line per event, written by whoever did it. How the team works, whatever the company: `playbook.md`.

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
- [ ] <The tracker> open to `chief-<company>` <or: no tracker>
- [ ] The chief has loaded pstack, and says so in the log
- [ ] The bridge proven with every repo bot, and a line from each in the log
- [ ] Every repo bot reaches pstack and its remote, with an account that can open pull requests <or: no remote yet>
- [ ] The sweep on, <when> <or: waits for the first repo>
- [ ] `check` calls nothing MISSING
- [ ] Hand-over done, `setup/` removed, and no work started by the setup
