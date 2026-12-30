# Engineering, Acme

The API keeps Acme's orders and stock, and the shop is the pages customers see. First: some orders arrive twice.

Kept by `chief-acme`. A repo bot corrects here what is about its own repo.

## Repos

Commands taken from the README and the package file. Nobody has run them yet.

| Repo | What it is | Where, and remote | Base | Install, test, run | Its bot |
|---|---|---|---|---|---|
| acme-api | Orders and stock | `C:/Users/ana/code/acme-api`, `acme-coffee/acme-api` | `main` | `npm install`, `npm test`, `npm run dev` (port 4000, database in memory) | `acme-api` |
| acme-web | The shop | `C:/Users/ana/code/acme-web`, `acme-coffee/acme-web` | `main` | `npm install`, `npm test`, `npm run dev` (port 3000, needs the API on 4000), `npm run build` | `acme-web` |

## Contracts between repos

| What | Exposed by | Used by | Defined in |
|---|---|---|---|
| The HTTP API | acme-api | acme-web | `acme-api/openapi.yaml`; acme-web writes `src/client.js` from it with `npm run client` |

Order of a change: the exposing side first, with the old format still valid; then the consumer. One batch at a time on a contract. A change in the API has broken the shop twice.

## Going live

| Repo | Where it runs | How it goes live, and by whose hand |
|---|---|---|
| acme-api | Fly, app `acme-api` | Ana, by hand, with `npm run deploy` (runs the tests, then `fly deploy`) |
| acme-web | Netlify | By itself, on every push to `main` (`.github/workflows/deploy.yml`) |

- Nothing goes live on a Friday. For acme-web that means no merge on a Friday.
- How production is watched: nobody watches it yet.

## Seen in the files, not tried

- `acme-web/.github/workflows/deploy.yml` runs `npm ci`, and the repo has no `package-lock.json`, so the deploy would likely fail.
- `npm run client` in acme-web calls `scripts/client.js`, which is not in the repo.
- Duplicate orders: `acme-api/src/orders.js` makes a new order for every payment notice and never looks at whether that payment already has one. The README says the provider can send a notice more than once. Not reproduced yet.

## How we work here

- With pstack: the chief, the repo bots, their builders and their verifiers. `node "C:/Users/ana/OpenBot/Shared/ringroad/acme/bridge" pstack` says how.
- Merge: Ana, one pull request at a time.
- At once: one batch per repo, two repos in parallel.
- Builders and verifiers run on: `claude-agent/opus`, effort max.
- Without asking: the Orca repo bots start in Full access, so they run commands and edit files on this computer without stopping to ask. It changes in the bot's settings, Permissions.
- Orca by itself: "Look around" runs every 4 hours on weekdays and only reads and suggests; "Memory upkeep" runs at night. Both spend the plan and are changed in the bot's settings. On Windows, bots stop when Orca closes.
- Tickets: `tickets/` in this folder.

## Accounts and keys

Names only, never a value.

- GitHub: `acme-coffee`, signed in with `gh` on this computer. Both repo bots reach their repo with it (permission ADMIN, seen 2026-12-30).
- `NETLIFY_AUTH_TOKEN`: a GitHub Actions secret of acme-web.

## Decisions and assumptions

- 2026-12-30 Ana: the API deploy stays Ana's, by hand.
- 2026-12-30 Ana: the duplicate orders come first.
- 2026-12-30 Assumed: the API runs on Fly, from `scripts/deploy.sh`.
