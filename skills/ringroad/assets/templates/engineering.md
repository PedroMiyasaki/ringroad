# Engineering, <Company>

<What the software does and for whom, and what matters most in it right now. Two lines.>

Kept by `chief-<company>`. A repo bot corrects here what is about its own repo. Drop what stays empty.

## Repos

Commands taken from the README and the CI. Nobody has run them yet.

| Repo | What it is | Where, and remote | Base | Install, test, run | Its bot |
|---|---|---|---|---|---|

Seen and left without a bot: <repo, and why>.

## Contracts between repos

| What | Exposed by | Used by | Defined in |
|---|---|---|---|

Order of a change: the exposing side first, with the old format still valid; then the consumer. One batch at a time on a contract.

## Going live

| Repo | Where it runs | How it goes live, and by whose hand |
|---|---|---|
| <repo> | <host> | <by itself, when something is merged to `<branch>` (`<workflow>`) | <Person>, by hand, with `<command>`> |

- <When nothing goes live, if the person said so.>
- How production is watched: <a routine, an address, or: nobody watches it yet>.

## How we work here

- With pstack: the chief, the repo bots, their builders and their verifiers. `node "<path>/bridge" pstack` says how.
- Merge: <Person>, one pull request at a time.
- At once: one batch per repo, two repos in parallel.
- Builders and verifiers run on: <model, and effort>.
- Without asking: <what the coding tool lets the repo bots do on this computer, and where to change it>.
- Tickets: `tickets/` in this folder.

## Accounts and keys

Names only, never a value.

- <The GitHub account the builders use. The name of each key, and where it lives if the context says so.>

## Decisions and assumptions

- <YYYY-MM-DD> <Person>: <decision>.
- <YYYY-MM-DD> Assumed: <what, and from what>. Correct it if it is wrong.
