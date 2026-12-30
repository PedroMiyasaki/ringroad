# Acme

Acme roasts coffee and sells it online, mostly to people at home and to a few offices. What can't wait now: some orders arrive twice.

The company's sheet, for all of Acme's bots: what everybody needs, and nothing that belongs to a single area. The chief sees that it stays whole. When something here stops being true, change the line.

## People

| Who | Decides, does, may ask for | How to reach |
|---|---|---|
| Ana | Writes the code and does nearly everything on a screen. Merges, deploys the API, approves what goes outside. May ask any bot for anything | Each bot's own chat, in OpenBot and in Orca |
| Ben | Roasts and buys the green coffee. Decides what to buy up to 2,000 euros, above that asks Ana | Uses no bots: Ana talks to Ben and brings the answer |
| Lucia | Packs the orders and answers the customers | Through Ana |

## Areas

Each lead runs its area to the end and answers Ana directly. The chief leads engineering and hands out what crosses areas.

| Area | Lead | Covers | Folder |
|---|---|---|---|
| Engineering | `chief-acme` | Priorities, what crosses repos, tickets, production | `engineering/` |
| Marketing | `marketing-acme` | Newsletter, Instagram, the content calendar | `marketing/` |
| Purchasing | `purchasing-acme` | Green coffee: four importers, quotes, the monthly buy | `purchasing/` |

Under engineering, in Orca, one bot for each repo: `acme-api` (acme-api), `acme-web` (acme-web).

## Rules of the house

- Nothing goes live on a Friday.
- Nothing goes out without Ana reading it first.
- Ana deploys the API by hand and wants to keep doing that.
- Ana likes short answers and not many questions: show what is ready, and Ana says yes or no.
- Names are simple and lowercase.
- Work comes down. Little goes up. The rest is written. A bot writes to the chief only when it is stuck or needs a decision, and to a colleague only when that colleague has to act on something now. What is ready goes straight to Ana.
- Runs on: Ana's Claude account, Opus at max effort, in OpenBot and in Orca. Both spend the same plan.
- On a clock: `chief-acme`, weekdays 8:30, a check for stopped work. `marketing-acme`, Mondays, the newsletter that is due. `purchasing-acme`, Mondays, prices about to run out. Each speaks only if Ana has to act.

What happened: `log.md` beside this file, one line per event, written by whoever did it.

## Decisions and assumptions

What touches one area is in that area's sheet.

- 2026-12-30 Ana: yes to this team of five: the chief, two area leads and two repo bots.
- 2026-12-30 Assumed: no bot for packing and customer replies, since that is Lucia's work. The plan said so.

## Setup

Where the setup stands and, if it stopped, what it waits for. A later run picks up from here.

- [x] Plan shown to Ana, and the yes: 2026-12-30
- [x] pstack in place
- [x] The bridge, `team.json`, and a folder and a sheet for each area
- [x] The bots: the chief, and one lead for each business area
- [x] The repo bots, each with its instructions
- [x] The way up to the chief: the Local scripts switch in chief-acme's settings, which only Ana can turn on
- [x] The chief has loaded pstack, and says so in the log
- [x] The bridge proven with every repo bot, and a line from each in the log
- [x] Every repo bot reaches pstack and its remote, with an account that can open pull requests
- [x] The sweep on, weekdays 8:30
- [x] `check` calls nothing MISSING
- [x] First job handed to its owner: the orders that arrive twice, to chief-acme
- [x] Hand-over done, `setup/` removed
