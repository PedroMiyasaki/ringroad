# The company folder

Everything the team knows is in one folder. Every bot reads it, and any text editor opens it. Its place depends on the bots' tool, such as `~/OpenBot/Shared/ringroad/acme/`.

```
acme/
├─ company.md             people, areas, house rules, decisions that touch everyone, how far the setup got
├─ log.md                 what happened, one line per event
├─ playbook.md            how the team works, for the bots
├─ team.json              who is who, for the bridge
├─ engineering/
│  ├─ area.md             repos, contracts between them, how each one goes live
│  ├─ tickets/
│  │  ├─ _template.md
│  │  └─ 0001-count-an-order-once.md
│  ├─ chief.md            the chief's instructions, when its tool reads them from here
│  └─ repos/acme-api.md   a repo bot's instructions, when its tool reads them from here
├─ marketing/
│  ├─ area.md             rhythm, people, rules, what is open now, decisions
│  └─ ...                 what the lead makes: a calendar, a draft, a comparison
├─ purchasing/
│  └─ area.md
└─ bridge/                the script, and what it remembers about this computer
```

A complete one is in [`examples/acme`](../../examples/acme/README.md).

## Who writes where

| File | Who keeps it true |
|---|---|
| `company.md` | The chief. A lead adds a decision that touches another area |
| `<area>/area.md` | The lead of that area, and nobody else |
| `engineering/area.md` | The chief. A repo bot corrects what is about its own repo |
| A ticket | The chief opens it. Its status follows the log |
| `log.md` | Whoever did it, through the bridge |
| `playbook.md` | Nobody, unless you want your team to work differently |

You can edit any of them by hand.

## The log

Each line has the date and time, who, the piece of work, the event and one sentence, separated by `|`:

```
- 2026-12-30 15:28 | chief-acme > acme-api | 0001 | sent | An order that arrives twice is counted once
- 2026-12-30 15:28 | acme-api | 0001 | started | Started ticket 0001: count a repeated order.paid event once in dayTotal (src/orders.mjs).
- 2026-12-30 15:33 | acme-api | 0001 | done | Ticket 0001 done as far as this side can see: repo at 4f8df41, tests pass. [...]
```

A `>` between two names is a message. A line without one woke nobody. The more lines have no `>`, the quieter the team.

| Event | Written with | Meaning |
|---|---|---|
| `started`, `stuck`, `ready`, `merged`, `done`, `dropped` | `log <event>` | What happened to a piece of work. The ticket's status follows |
| `note` | `log note` | Anything else that a colleague will want to find later |
| `blocked`, `decision`, `answer` | `up <event>` | It was also sent to the chief |
| `sent` | `down`, `across` | Work, or news, that went to a repo bot |

## The states of a ticket

`proposal` → `open` → `started` → `ready` → `merged` → `done`

A ticket can become `stuck` or `dropped` at any point. `merged` means that the code is in. `done` means that somebody saw it working where your customers use it.

## What the bridge remembers

`bridge/state/` holds what belongs to this computer: which session works on which ticket, and what the sweep has already brought up. It is never shared, and you can delete it. The next message about a ticket then starts a new session, and the sweep repeats itself once.

## What is never in here

Passwords, keys, and the personal data of your customers. A sheet says what a key is called and where it is kept.

## Sharing it between two computers

The folder can be a private git repo, and the bridge keeps the copies in step. [Two computers](../../skills/ringroad/references/two-computers.md) has the steps. The automated tests cover it, and no real pair of computers has run it yet.
