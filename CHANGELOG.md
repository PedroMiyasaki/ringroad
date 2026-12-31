# Changelog

What changed for whoever uses the skill. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the versions follow [SemVer](https://semver.org).

To bring a team that you already have up to date, see [Bring the script up to date](docs/guides/grow-or-close.md#bring-the-script-up-to-date).

## 0.2.0 - 2026-12-31

A team is built from your job at a company, and not from a problem of today.

**Changed**

- **You describe how you work there:** your job and where it ends, how an idea gets to production, the tracker and the other systems, the areas, the repos, and what everybody there knows. A bug or an idea that comes up is written down where it belongs. The setup starts no work.
- **The team has your authority, never more.** What somebody else decides still goes to them. Your colleagues keep their issues, their branches and their reviews.
- **The issue stays in your tracker.** A ticket in the company folder is only the brief for a repo bot, and carries the issue's key: `ENG-12-short-name.md`.
- **A repo bot says less while it works.** Until its pull request is ready, each turn ends with one short line. What it brings you then has 120 words at most, and names what is still open.
- **A pass ends the checking, and so do two fixes.** A verifier tries to break the change, and fails it only for what the change itself breaks for somebody. What was there before, or hardly matters, is written down and starts no new round. If it still fails after the second fix, you hear what is left, and the question behind it.
- **What a reviewer writes goes straight to the repo bot,** which watches its own pull request. You don't carry it.
- The example company is a new one, with a head of engineering who also looks after partners and support.

**Added**

- **What everyone knows.** A few lines in `company.md` stand in every bot's instructions, word for word. The bridge puts them in front of every builder and verifier, and `check` names the bot that lacks one.
- **The cycle in your engineering sheet:** who does each stage from plan to maintain at your company, and what it leaves for the next one.
- **The practices** that a team starts out with, in its playbook, and [who found out each of them](docs/ideas/practices.md).
- **A ticket for two repos** is done when both bots have said so, each for its own part. When the first part is in, the bridge tells its bot whose turn it is now, and how to say it. When that part is seen live, it does so once more. If a contract moves in between, the other side is told again.
- **Builders and verifiers share the computer.** Each one is told to take a port that it saw free, and to stop only what it started.
- **Bots fetch before they read a repo.** In the lab, one of them briefed its builder from an old copy.
- **A question about the sheet at the end.** When a repo bot logs `done`, the script asks whether the engineering sheet still tells the truth.
- **[One feature through all six stages](examples/first-feature/README.md),** beside what one agent alone made of the same issue.

**Fixed**

- A builder's task that a bot keeps beside the ticket, under the same number, is no longer taken for the ticket.

**Moved**

- The ticket that went through the real Claude Code is no longer an example. It is [a page of the evaluation](docs/evaluation/claude-code.md).

## 0.1.0 - 2026-12-30

First public version.

- The skill `ringroad`: from a recording to a team, and then to add, check, change or close one.
- The bridge, which joins the bots' tool and the coding tool, keeps the log, finds pstack, brings it up to date when you ask, and looks for work that stopped.
- Tools with a page: OpenBot, Grok Bot, ChatGPT dots and Claude Duet for the bots. Orca, Claude Code, Codex, Grok Build and OpenCode for the code. [What was tried in each](docs/reference/tools.md).
- Two examples: a whole team, and one ticket from start to end.
