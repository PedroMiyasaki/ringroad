# The company folder

Everything the team knows is in one folder. Every bot reads it, and any text editor opens it. Its place depends on the bots' tool, such as `~/OpenBot/Shared/ringroad/acme/`.

```
acme/
├─ company.md             what everyone knows, people, areas, systems, decisions that touch everyone, how far the setup got
├─ log.md                 what happened, one line per event
├─ playbook.md            how the team works, for the bots
├─ team.json              who is who, for the bridge
├─ engineering/
│  ├─ area.md             how work goes from an idea to production, repos, contracts between them, how each one goes live
│  ├─ tickets/
│  │  ├─ _template.md
│  │  └─ ENG-214-pause-subscription.md
│  ├─ chief.md            the chief's instructions, when its tool reads them from here
│  └─ repos/acme-api.md   a repo bot's instructions, when its tool reads them from here
├─ partners/
│  ├─ area.md             rhythm, people, rules, what is open now, decisions
│  └─ ...                 what the lead makes: a checklist, a draft, a comparison
├─ support/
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

## What everyone knows

`company.md` opens with a few facts about your company, between two marks that you don't see when the page is rendered:

```
<!-- everyone -->
- An account is the company that pays, and a member is a person in it. We mixed them up once, and invoiced the wrong people.
- ...
<!-- /everyone -->
```

Every bot has the same lines in its own instructions, because it reads those in every turn and a sheet only when it thinks of it. The bridge adds them to what a builder and a verifier get. `check` compares, and names each bot that lacks one.

## The log

Each line has the date and time, who, the piece of work, the event and one sentence, separated by `|`:

```
- 2026-12-31 04:16 | acme-api > acme-web | ENG-214 | sent | acme-api ENG-214: openapi.yaml on eng-214-pause-subscription now has POST /accounts/{account}/pauses [...]
- 2026-12-31 04:35 | acme-api | ENG-214 | note | Fix round 1 pushed to PR #216 at f5e36b2. Second verification starting at that head.
- 2026-12-31 04:42 | acme-api | ENG-214 | ready | Verified at f5e36b2: https://github.com/acme-coffee/acme-api/pull/216 [...]
```

These are from [the feature](../../examples/first-feature/log.md). A `>` between two names is a message. A line without one woke nobody. The more lines have no `>`, the quieter the team.

| Event | Written with | Meaning |
|---|---|---|
| `started`, `stuck`, `ready`, `merged`, `done`, `dropped` | `log <event>` | What happened to a piece of work. The ticket's status follows |
| `note` | `log note` | Anything else that a colleague will want to find later |
| `blocked`, `decision`, `answer` | `up <event>` | It was also sent to the chief |
| `sent` | `down`, `across` | Work, or news, that went to a repo bot |

## The states of a ticket

`proposal` → `open` → `started` → `ready` → `merged` → `done`

A ticket can become `stuck` or `dropped` at any point. `merged` means that the code is in. `done` means that somebody saw it working where your customers use it. A ticket for two repos is `done` when both have said so. Until then it stays `started`, and the script reminds the first bot to tell the second when there is something to build on, and again when it is live.

## What the bridge remembers

`bridge/state/` holds what belongs to this computer: which session works on which ticket, and what the sweep has already brought up. It is never shared, and you can delete it. The next message about a ticket then starts a new session, and the sweep repeats itself once.

## What is never in here

Passwords, keys, and the personal data of your customers. A sheet says what a key is called and where it is kept.

## Sharing it between two computers

The folder can be a private git repo, and the bridge keeps the copies in step. [Two computers](../../skills/ringroad/references/two-computers.md) has the steps. The automated tests cover it, and no real pair of computers has run it yet.
