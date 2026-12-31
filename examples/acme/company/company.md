# Acme

Coffee subscriptions for offices: an office picks its coffees and how often, and a box shows up. About thirty people and around six hundred offices. This quarter (as said on 2026-12-31) it is all about keeping the offices we have: fewer cancellations.

The company's sheet, for all of Acme's bots: what everybody needs, and nothing that belongs to a single area. The chief sees that it stays whole. When something here stops being true, change the line.

## What everyone here knows

Every bot has these lines in its own instructions, and a builder and a verifier get them with their work. When one changes, change it here and tell the bots: `check` names whoever still has the old one.

<!-- everyone -->
- An account is the company that pays, a member is a person in it, and a box is one delivery. Mixing up account and member once invoiced the wrong people.
- Roasters are partners, never customers. Marta is very clear about that.
- No customer data in a ticket or in a prompt: we are in Europe.
- It is Lucia's support team that writes to the offices, never anybody else.
- The API always goes out first and keeps working with the old web: shipping both together last March kept offices from logging in for half a day.
- We like boring technology: the database is Postgres and stays Postgres. Why is written in acme-api, in docs/adr.
- Production of the API and the web is a release Ana cuts by hand, Tuesdays and Thursdays, never in the first week of the month, when the invoices go out.
<!-- /everyone -->

## People

| Who | Their job here, and what they decide | How to reach them |
|---|---|---|
| Ana | Head of engineering, reports to Marta. The code, that it works and how it is built are Ana's. Looks after new roasters' technical side and the hard part of support. Reads pull requests before 11, then in meetings all day | Each bot's own chat, in OpenBot and in Orca |
| Marta | CEO. Money and new contracts, the roaster deals among them | Through Ana |
| Ben | Product manager. Decides what gets built, with Ana in the room; Ana says what it costs | Through Ana |
| Theo, Lin | Engineers. They and Ana review each other's work | Through Ana, or on the pull request |
| Lucia | Runs support, three people, in Intercom. Her team writes to the offices | Through Ana |

This team works for Ana. It can do what Ana can, never more.

## Areas

Each lead runs its area to the end and answers Ana directly. The chief leads engineering and hands out what crosses areas.

| Area | Lead | Covers | Folder |
|---|---|---|---|
| Engineering | `chief-acme` | From an idea to something seen working: designs, what crosses repos, tickets, production | `engineering/` |
| Partners | `partners-acme` | The technical side of new roasters: keys, test order, docs, where each one is | `partners/` |
| Support | `support-acme` | The hard part of support: what Lucia's team can't answer, known issues, the Friday summary | `support/` |

Under engineering, in Orca, one bot for each repo: `acme-api`, `acme-web`, `acme-infra`.

## Systems

| System | What is in it, and who writes there | Can the bots reach it |
|---|---|---|
| Linear, team ENG | Every piece of engineering work: backlog, todo, in progress, in review, done. If it isn't there, nobody builds it | Not yet. Ana connects it for `chief-acme`; until then Ana pastes the issue |
| GitHub, `acme-coffee` | The three repos, pull requests, CI and deploy workflows | Through `git` and `gh` on this computer |
| Intercom | Support's conversations with offices | No, and left that way (assumed): it holds customer data |
| Ana's documents, `C:/Users/ana/Documents/acme/` | `partners/`: the roaster sheet and the steps. `support/`: known issues and the Friday summaries | All bots can read them on this computer |

## Rules of the house

- Ana keeps doing the releases.
- A new contract, or anything with money, goes to Marta.
- Work comes down. Little goes up. The rest is written. A bot writes to the chief only when it is stuck or needs a decision, and to a colleague only when that colleague has to act on something now. What is ready goes straight to Ana.
- With Ana: short answers, evidence and not opinions, one question at a time.
- Runs on: Ana's Claude account, through OpenCode, `claude-agent/opus` at `max`, in OpenBot and in Orca. Both spend the same plan.
- On a clock: `chief-acme`, weekdays 8:30, a sweep that wakes it only if work stopped. `support-acme`, Fridays 8:30, the draft of Lucia's summary. Orca's own look-around runs for each repo bot every 4 hours on weekdays.

What happened: `log.md` beside this file, one line per event, written by whoever did it. How the team works, whatever the company: `playbook.md`.

## Decisions and assumptions

- 2026-12-31 Ana: build the team as planned, and set `opencode service set disabled true` (undo: `opencode service unset disabled`).
- 2026-12-31 Assumed: Ana merges the pull requests of this team after the review. Ana said a second person reviews and it is squashed into main, not who presses the button.

## Ideas

Proposals waiting for Ana.

## Setup

- [x] Plan shown to Ana, and the yes: 2026-12-31
- [x] pstack in place
- [x] The bridge, `team.json`, and a folder and a sheet for each area
- [x] The bots: the chief, and one lead for each business area
- [x] The repo bots, each with its instructions
- [x] The way up to the chief: Local scripts for `chief-acme`, on and tried
- [ ] Linear open to `chief-acme`: waits for Ana (OpenBot, Marketplace, Apps)
- [x] The chief has loaded pstack, and says so in the log
- [x] The bridge proven with every repo bot, and a line from each in the log
- [x] Every repo bot reaches pstack and its remote, with an account that can open pull requests
- [x] The sweep on, weekdays 8:30
- [x] `check` calls nothing MISSING
- [x] Hand-over done, `setup/` removed, and no work started by the setup
