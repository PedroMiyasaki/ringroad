# Acme, a whole example

Ana talks about the company for a few minutes. An agent with this skill builds the team. This folder has the recording, every message that Ana saw, and every file that came out.

| | |
|---|---|
| [transcript.txt](transcript.txt) | What Ana said |
| [what-ana-saw.md](what-ana-saw.md) | The plan, the three clicks and the hand-over, word for word |
| [company/](company/company.md) | The company folder: its sheet, one sheet for each area, the log, who is who |
| [bots/](bots/chief-acme.md) | The instructions of the five bots |
| [first-runs.md](first-runs.md) | Two of the leads at work for the first time. One did well, and one didn't do what it said |

The company folder also held [the playbook](../../skills/ringroad/references/playbook.md), the ticket template and the bridge. They are the same for every company, so they aren't repeated here.

## What was real

Ana, Acme and the coffee are made up. So are the repos, which hold just enough code to be read.

| Real | Stand-in |
|---|---|
| The agent: Claude Sonnet 5.6, with the skill and the recording, and nothing else | OpenBot and Orca. Two programs took the same commands and answered in the same format |
| Every word that the agent wrote | Ana's yes and Ana's clicks |
| The first run of each routine, in a session of its own | Everything else that the five bots said. Those answers were prepared |
| git, the files, the bridge and its log | GitHub |

It took 91 turns and a little over six minutes, on Windows, on 30 December 2026. At list prices the setup cost $1.11, and the first runs of its three routines $0.39.

I changed one thing: the paths say `C:/Users/ana`, where they said the folder of the lab. Three answers are in [the log](company/log.md) twice, because the stand-in for Orca gave them twice. The bridge had sent each message once.

This is the last of three setups of Acme, and the skill changed between them. [How it was tested](../../docs/evaluation/README.md) says what the first two lacked.

## What to look for

**A slip that was corrected.** Ana says Thursday, and then Friday. Only Friday is in the files. The agent also saw that a merge in the shop's repo is a deploy, so the Friday rule covers that merge.

**A password.** Ana says one, and takes it back. The agent copied it nowhere. The hand-over says that it is in the recording, and that it is worth changing.

**What nobody said.** The shop's deploy runs `npm ci`, the repo has no lockfile, and so a merge may not be reaching the shop. An importer's price runs out on a Saturday, so the hand-over tells Ana to ask Ben by the day before.

**What always gets forgotten.** Ana forgets the newsletter until the night before, and twice an importer's price ran out. So two of the leads look at those dates every Monday. The plan said so before anything existed.

**A person who uses no bots.** Ben buys the coffee and will never open a chat. So [the purchasing lead](bots/purchasing-acme.md) writes what Ana has to ask Ben, and Ana brings the answer. There is one such question in [its first run](first-runs.md).

**Rules with a source.** *"A change in the API can break the shop (it has, twice)"*, in [the chief's instructions](bots/chief-acme.md), is something Ana said. Because of it, the API side goes first and keeps the old format working.

**Doubts that stay doubts.** Is Ben's limit of 2,000 euros for each order, or for the month? The recording doesn't say. [The purchasing sheet](company/purchasing/area.md) adds up the open quotes to show why it matters, and leaves the question for the day it comes up.

**Who writes to whom.** Every bot has the same short answer: the chief when it is stuck, a colleague who has to act now, and otherwise the log.

## What I would tell it to change

- **The newsletter routine said that it would show a draft, and didn't.** The setup saw the status `succeeded` and a file with the draft, and turned the routine on. [The first runs](first-runs.md#marketing-acme-the-newsletter) have the whole story.
- The text of `acme-api` is a little over the 4,000 characters that the skill asks for. How Orca starts a builder is in both repo bots, and once in the engineering sheet would do. It says `--agent opencode` because Ana's Orca runs OpenCode, with a Claude account.
- The purchasing sheet lists the question about Ben's limit under "Assumed". Nobody assumed anything there.
