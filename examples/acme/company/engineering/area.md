# Engineering, Acme

The API holds accounts, members, subscriptions, boxes, orders and invoices; offices use the web; AWS is in Terraform. This quarter: fewer cancellations.

Kept by `chief-acme`. A repo bot corrects here what is about its own repo.

## How work goes here

| Stage | Who, here | What it leaves |
|---|---|---|
| Plan | Ben and Ana, every second Monday. Ben decides what goes in, Ana says what it costs | An issue in Linear, team ENG. Not in Linear, not built |
| Design | `chief-acme` drafts, Ana decides | The brief in `tickets/`. What is hard to undo gets an ADR in `acme-api/docs/adr`, in the same pull request |
| Build | The repo bot's builder | Branch `eng-142-short-name`, pull request `ENG-142: what changes`, under 300 lines without the generated ones, description filled in from the template |
| Test | The CI, then a verifier that wrote none of it, then one review by Ana, Theo or Lin, whoever didn't write it | What was run and what was seen, in the pull request |
| Deploy | Squash into main. See "Going live" | The release, and a line in the log |
| Maintain | The repo bot looks at it working. `support-acme` hears what offices saw | `done` in the log, or a new issue |

People look at Linear, so the issue stays there, in backlog, todo, in progress, in review, done. The ticket in `tickets/` is the brief for the repo bot, named after the issue (`ENG-142-short-name.md`), with its link. Linear moves the issue by itself when the pull request title carries the key.

## Repos

Commands taken from the README and the CI. Nobody has run them yet.

| Repo | What it is | Where, and remote | Base | Install, test, run | Its bot |
|---|---|---|---|---|---|
| acme-api | Subscriptions, orders, billing | `C:/Users/ana/code/acme-api`, `acme-coffee/acme-api` | main | `npm install`, `npm test`, `npm run dev` (port 4000, data in memory) | `acme-api` |
| acme-web | What offices use | `C:/Users/ana/code/acme-web`, `acme-coffee/acme-web` | main | `npm install`, `npm test`, `npm run build`, `npm run dev` (port 3000, needs the API on 4000) | `acme-web` |
| acme-infra | Terraform for AWS | `C:/Users/ana/code/acme-infra`, `acme-coffee/acme-infra` | main | `terraform init`, `terraform fmt -check`, `terraform validate` | `acme-infra` |

## Contracts between repos

| What | Exposed by | Used by | Defined in |
|---|---|---|---|
| The HTTP API | acme-api | acme-web (generates its client with `npm run client`) | `acme-api/openapi.yaml` |
| The `/partner` routes; CSV for small roasters, with the same columns as the API's fields | acme-api | The roasters' systems, updated once or twice a year, so these only grow | `acme-api/openapi.yaml` |
| Cluster and bucket names | acme-infra | The deploy workflows of acme-api and acme-web | `acme-infra/main.tf` |

Order of a change: the exposing side first, with the old format still valid; then the consumer. A migration goes out in a release of its own, before the code that needs it.

## Going live

| Repo | Where it runs | How it goes live, and by whose hand |
|---|---|---|
| acme-api | AWS | Staging by itself on merge to main (`staging.yml`). Production: Ana, by hand, `npm run release`; the `v*` tag goes out (`production.yml`) |
| acme-web | AWS, S3 | Staging by itself on merge to main. Production: Ana, by hand, `npm run release`, after the API |
| acme-infra | AWS | **A merge to main applies to staging and to production by itself** (`apply.yml`, `terraform apply -auto-approve`). A pull request shows the plan |

- Releases: Tuesdays and Thursdays, never in the first week of the month.
- How production is watched: nobody said.

## The bots here

- With pstack: the chief, the repo bots, their builders and their verifiers. `node "C:/Users/ana/OpenBot/Shared/ringroad/acme/bridge" pstack` says how.
- At once: one batch per repo, two repos in parallel. The limit is what Ana can review.
- Builders and verifiers run on `claude-agent/opus` at `max`, this setup's standard.
- Without asking: the Orca bots start in Full access, so they run commands and edit files without asking. Changed in each bot's settings, Permissions.
- Orca also runs, for each bot: a read-only look-around every 4 hours on weekdays, 8 AM to 8 PM, and memory upkeep at night. On Windows the bots stop when Orca closes.
- Theo and Lin work in these repos. Their issues, branches and pull requests are theirs.

## Accounts and keys

Names only, never a value.

- GitHub: `acme-coffee`, signed in with `gh` on this computer (ADMIN on the three repos, as the repo bots reported on 2026-12-31). GitHub is connected in Orca.
- Staging has a password. Its value is kept out of these files.

## Decisions and assumptions

- 2026-12-31 Ana: releases stay with Ana.
- 2026-12-31 Assumed: "first week of the month" means the 1st to the 7th.
- 2026-12-31 Assumed: a merge in acme-infra waits for Ana and, since it reaches production, also stays out of the first week. Ana spoke about releases; `apply.yml` shows the merge applies by itself.
