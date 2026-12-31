# Acme, a whole team

Ana is the head of engineering at Acme, which sends coffee to offices by subscription. She talks about the job for a few minutes, and an agent with this skill builds the team for it. This folder has what Ana said, every message that Ana saw, and every file that came out.

| | |
|---|---|
| [transcript.txt](transcript.txt) | What Ana said |
| [what-ana-saw.md](what-ana-saw.md) | The plan with the org chart, the clicks and the hand-over, word for word |
| [company/](company/company.md) | The company folder: its sheet, one sheet for each area, the log, who is who |
| [bots/](bots/chief-acme.md) | The instructions of the six bots |
| [first-run.md](first-run.md) | The support lead at work for the first time |

```
Ana, head of engineering
 └─ chief-acme         leads engineering, from an idea to seen working in production
     ├─ partners-acme  the roasters: their keys, test orders and docs
     ├─ support-acme   what Lucia's support team can't answer, and the summary they get on Fridays
     ├─ acme-api       a repo: subscriptions, orders, billing
     ├─ acme-web       a repo: what the offices use
     └─ acme-infra     a repo: Terraform, on AWS
```

What the team does with a feature, from the issue to production, is [the other example](../first-feature/README.md).

## What to look for

**The company, in every bot.** Seven lines say what everyone at Acme knows: an account isn't a member, roasters are never customers, the API goes out first, and why. They are in [the company's sheet](company/company.md#what-everyone-here-knows) and, word for word, in all six bots. Whoever builds or tests something gets them too.

**The way Acme already works.** The plan, the tracker, the branch names, who reviews and when a release goes out are [one table](company/engineering/area.md#how-work-goes-here), with Acme's own people in it. Nothing moved to a new place: the issues stay in Linear.

**What isn't Ana's.** Ben decides what gets built, Marta decides the deals with the roasters, and only Lucia's team writes to the offices. The team works for Ana, so it can't do any of that either. Theo and Lin keep their own branches and their own reviews.

**A merge that is a deploy.** Ana says that staging happens by itself and that production goes out by hand. In `acme-infra` that isn't true: a merge applies Terraform to production. The agent found it in the repo's workflow, and it is the first thing that [the plan](what-ana-saw.md#1-the-plan) asks Ana to check. Now [that repo's bot](bots/acme-infra.md) says so whenever it asks for a merge.

**A slip that was corrected.** Ana says Mondays, and then Tuesdays and Thursdays. Only the correction is in the files.

**A password.** Ana says one, and takes it back. The agent copied it nowhere, and the hand-over says that it is worth changing.

**Doubts that stay doubts.** Who presses the merge button after a review? Is the first week of the month days 1 to 7? Ana didn't say. Both are in the sheets as assumed, with a date. How production is watched is there too, as "nobody said".

**Work that nobody started.** One roaster's test order came back without the grind size. The agent saw that in Ana's spreadsheet, looked for the word in the code, wrote both down for [the partners lead](company/partners/area.md), and left it there. A setup builds the team. The first piece of work goes in when Ana says so.

## What was real

Ana, Acme and the coffee are made up. So are the repos, which hold just enough code to be read.

| Real | Stand-in |
|---|---|
| The agent: Claude Sonnet 5.6, with the skill, the recording, Ana's documents and the three repos | OpenBot and Orca. Two programs took the same commands and answered in the same format |
| Every word that the agent wrote | Ana's yes and Ana's clicks |
| [The first run](first-run.md) of the Friday summary, in a session of its own | What the bots answered when the chief said hello. Those answers were prepared |
| git, the files, the bridge and its log | GitHub. And there was no Linear, so its connection stays on the list of what waits for Ana |

It took 76 turns and a little under eight minutes, on Windows, on 31 December 2026. At list prices the setup cost $1.27, and the first run of the summary $0.17.

I changed one thing: the paths say `C:/Users/ana`, where they said the folder of the lab. [How it was tested](../../docs/evaluation/README.md) has the runs before this one, and what they lacked.

## What I would tell it to change

- The instructions of the chief and of the repo bots are over the 5,000 characters that the skill asks for, by up to 700. A repo bot reads all of that in every turn.
- "Opus at max effort", for every bot and every builder, is the most expensive way to run this team. The plan says so in half a line, and offers nothing cheaper.
- The plan doesn't mention Juniper, the roaster with the missing grind size. Ana hears of it only in the hand-over.
