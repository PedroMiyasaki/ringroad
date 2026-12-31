# The best arguments against it

These are the strongest arguments I found against a team of bots like this one, each with what I think is left of it. Two of them are right.

| | The argument | What is left of it |
|---|---|---|
| 1 | [One agent is enough](#1-one-agent-is-enough) | **It is right** for one repo or one task |
| 2 | [It costs more](#2-it-costs-more) | **It is right** |
| 3 | [Agents are bad at coordinating](#3-agents-are-bad-at-coordinating) | Mostly answered inside a repo, open between repos |
| 4 | [Quiet hides a bot that stopped](#4-quiet-hides-a-bot-that-stopped) | Answered for silence, not for wrong work |
| 5 | [You are copying an org chart](#5-you-are-copying-an-org-chart) | Answered for repos. For areas, it depends on yours |
| 6 | [You are the bottleneck anyway](#6-you-are-the-bottleneck-anyway) | Partly answered |
| 7 | [The lead has to know when work ends](#7-the-lead-has-to-know-when-work-ends) | It changed the design |

## 1. One agent is enough

On a benchmark of real bug fixes, every design with several agents did slightly worse than one agent ([Kim et al., 2026](https://arxiv.org/html/2512.08296)). The test had 20 tasks, so read it as a hint. Another study found that the advantage of several agents over one shrinks as models get better ([Gao et al., 2025](https://arxiv.org/abs/2505.18286)).

I tried it too. One agent alone got the same issue as the team in [the feature](../../examples/first-feature/README.md#one-agent-alone), three times, with the smallest model. Each time it opened two good pull requests, with tests and a look at the page in a browser, for 3% of the price.

Two things were missing. **Nobody to ask:** a box that is already planned when the pause begins, does it still go out? All three took it back, and listed that among their choices at the end. Ana and Ben had decided the opposite, because the roaster has seen it, and the chief had asked before anybody built. **Nobody to check:** all three accept a pause until the year 9999, and then plan a box every night for a day that doesn't exist. The team's builder made the same mistake. Its verifier found it.

It went the other way once. An account without a subscription worked at once in all three, and crashed the first page that the team's builder made.

**It is right.** With one repo and no business area, use one coding agent and a second one that checks the result. A team starts to pay when there are several repos, work in parallel, decisions that belong to other people, or work that has to survive the end of a session.

## 2. It costs more

Anthropic saw teams of agents use "3-10x more tokens" than one agent on the same task ([Phillips, 2026](https://claude.com/resources/articles/building-multi-agent-systems-when-and-how-to-use-them)). It names three causes: the same context given to several agents, messages between them, and summaries at each handover.

**It is right.** The feature cost [thirty times](../../examples/first-feature/README.md#what-it-cost) what one agent alone spent on it, and [a small bug](../evaluation/claude-code.md#what-it-cost) seven times. Half of the feature's price went into checking, and part of that was checks too many. Less talk removes most of the second cause and part of the third. The first one stays: the verifier reads the repo again, because it isn't supposed to take the builder's word.

## 3. Agents are bad at coordinating

A study of seven multi-agent systems found that between 41% and 86.7% of their tasks failed ([Cemri et al., 2025](https://arxiv.org/html/2503.13657)). When one feature is split between a planner, a programmer and a tester, "the subagents spent more tokens on coordination than on actual work" ([Phillips, 2026](https://claude.com/resources/articles/building-multi-agent-systems-when-and-how-to-use-them)).

The same post says what works: split by context, not by role. A repo is a context. One bot owns it, one builder writes at a time, and a verifier starts clean.

**Still open:** a change that needs two repos. Here it is one ticket with one leading bot, and whatever the other bot discovers goes to that lead. [The feature](../../examples/first-feature/README.md) went that way, the API first and the page after it. What the page's bot couldn't solve in its own repo went up once, as a decision, and the chief settled it.

The seams showed all the same. In the first tries the ticket was closed when only the API was out. In the last one nobody closed it, because each bot waited for the other to say *done*. And two verifiers wanted the same port at the same time. There is a rule for each of these now, and all of it comes from one feature in two small repos.

## 4. Quiet hides a bot that stopped

A bot that says nothing may be working, or it may have been dead since Tuesday. It may not know itself that it is stuck.

Reports wouldn't solve that. A bot that is lost can write a cheerful status. So [a script looks](quiet.md#the-price) at the log and the tickets, and the chief hears when something stands still.

**What is left:** the script sees silence, not nonsense. Work that is wrong and well reported is caught by the verifier, or by you.

## 5. You are copying an org chart

I am, and I say so on the front page. Anthropic warns against it: too many companies end up "with the agent architecture becoming a copy of their org chart" ([Sarkis, 2026](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop)). People need departments because one person can only know so much. A model can load the support sheet in a second.

What gets copied here is smaller than that: not the company's departments, but the things that one person answers for. A repo bot passes the test. It has its own code, history and way of going live. An area lead passes when the area has its own rhythm, people, files and rules about who approves. The limit of a model isn't what it can load. It is what happens when five kinds of work share one conversation. And an org chart has one use that a flat list of agents doesn't: you know at a glance whom to ask, and who may say yes.

**What is left:** a lead that exists only because the company has a department by that name. Retire a bot that nobody used in a month.

## 6. You are the bottleneck anyway

"Your agent count is the producer and your review rate is the consumer" ([Osmani, 2026](https://addyosmani.com/blog/orchestration-tax/)). Ten bots that bring you ten things a day have only moved the queue to your desk.

What helps is that each result arrives with its proof, that nothing else arrives, and that a repo carries one piece of work at a time. The [playbook](../../skills/ringroad/references/playbook.md#the-practices) sets the limit at what you can review with attention, and starts at two repos.

**What is left:** judgement is still one person's, one thing at a time. If you say yes without looking, no design helps you.

## 7. The lead has to know when work ends

At Cursor, "Planners should wake up when their tasks complete to plan the next step" ([Lin, 2026](https://cursor.com/blog/scaling-agents)). A chief that hands out work and never hears the end can't plan what follows.

**This one changed the design.** A ticket says who is waiting for it. When it is `done`, the next sweep tells the chief, and the chief tells that area. When a bot finishes something that a colleague was told to wait for, it writes to that colleague, once. Everybody else finds it in the log.

## What would prove me wrong

- One agent with good notes that does the same work across several repos, for less. The models are moving in that direction.
- A team that reports everything, whose person reads it all and decides better for it.
- A month in which the sweep brings up nothing and work was lost all the same.

If you see one of these, [open an issue](https://github.com/PedroMiyasaki/ringroad/issues). I would rather change the design than defend it.
