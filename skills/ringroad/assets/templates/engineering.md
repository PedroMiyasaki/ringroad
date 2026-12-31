# Engineering, <Company>

<What the software does and for whom, and what matters most in it right now. Two lines.>

Kept by `chief-<company>`. A repo bot corrects here what is about its own repo. Drop what stays empty.

## How work goes here

From an idea to something people use. `playbook.md` says what each stage is for. This table says who does it at <Company>, and it wins.

| Stage | Who, here | What it leaves |
|---|---|---|
| Plan | <Who decides what gets built, and when they meet> | <The issue, and in which state> |
| Design | `chief-<company>` drafts, <who> decides | The brief in `tickets/`, and <where the company keeps its decisions, such as ADRs> |
| Build | The repo bot's builder | <A branch and a pull request: how they are named, how small> |
| Test | The CI, then a verifier that wrote none of it, then <who reviews, and who asks them> | What was run and what was seen, in the pull request |
| Deploy | <Who merges, and how. Then how it goes live, by whose hand, on which days, and never when> | <The release, and a line in the log> |
| Maintain | The repo bot looks at it working. <Who else hears what breaks, such as the lead of support> | `done` in the log, or a new issue |

<With a tracker:> People look at <the tracker>, so the issue stays there, in the states <its states>. The ticket in `tickets/` is the brief for the repo bot. It is named after the issue, such as `<KEY>-12-short-name.md`, and holds the link. <What moves the issue: by itself when the pull request carries its key, or whoever did the step.>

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

## The bots here

- With pstack: the chief, the repo bots, their builders and their verifiers. `node "<path>/bridge" pstack` says how.
- At once: one batch per repo, two repos in parallel. The limit is what <Person> can review.
- Builders and verifiers run on: <model, and effort>.
- Without asking: <what the coding tool lets the repo bots do on this computer, and where to change it>.
- <The company's engineers who work in these repos.> Their issues, branches and pull requests are theirs.

## Accounts and keys

Names only, never a value.

- <The GitHub account the builders use. The name of each key, and where it lives if the context says so.>

## Decisions and assumptions

- <YYYY-MM-DD> <Person>: <decision>.
- <YYYY-MM-DD> Assumed: <what, and from what>. Correct it if it is wrong.
