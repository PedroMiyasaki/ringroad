# Why little goes up

> "Tokens are spent once. Context shapes every decision that follows."
> [Rahul Garg](https://martinfowler.com/articles/orchestrator-tax.html)

The first version of this team reported everything. In about two days, 13 messages went up to the bot in charge. Eight said that something was ready, and five were notes. None was blocked, and none needed a decision. Each one still woke the lead, which answered it in the same chat where I was trying to talk to it.

Every one of those bots did what its instructions said, so the instructions had to change.

## What a report costs

**It interrupts two.** A message to a bot starts a turn. The sender stops to write it, and the lead stops to answer it.

**It is paid for again on every turn.** "Claude Code sends your full conversation with every request" ([Claude Code docs](https://code.claude.com/docs/en/costs.md)). A status message stays in that conversation, and every later decision is made with it in view.

**It teaches the lead to skim.** Google's site reliability engineers learned that with people: "When pages occur too frequently, employees second-guess, skim, or even ignore incoming alerts" ([Site Reliability Engineering](https://sre.google/sre-book/monitoring-distributed-systems/)).

**It buries the person.** You talk to the chief in the same chat. If that chat fills up with news, you stop reading it, and you miss the one message that needed you.

## What the evidence says

The evidence points in this direction. It doesn't prove it. I found no study that isolates status messages from a worker to its lead.

| Source | What it saw | Mind that |
|---|---|---|
| [Kim et al., 2026](https://arxiv.org/html/2512.08296) | 260 setups. Success levels off at about 0.39 messages per turn, and after that "further messages add redundancy rather than novel information" | It counts all messages between agents, and calls this "a descriptive trend" |
| [Garg, 2026](https://martinfowler.com/articles/orchestrator-tax.html) | Two status checks pulled "tens of thousands of tokens" into the lead each time, and "every turn after that carried it forward" | One session, and the lead asked for them |
| [Hadfield et al., Anthropic, 2025](https://www.anthropic.com/research/multi-agent-research-system) | Early agents were "distracting each other with excessive updates" | No number |
| [Zhang et al., 2024](https://arxiv.org/html/2410.02506) | With 10 to 30% of the links between agents removed, scores went up by as much as 2.83% | Old models, short questions |

There is evidence on the other side too, and it matters. In the study by Kim et al., agents that never talked did worst of all. Among failures in seven multi-agent systems, "proceeding with wrong assumptions instead of seeking clarification" was 6.8%, and "withholding crucial information" was 0.85% ([Cemri et al., 2025](https://arxiv.org/html/2503.13657)). A missing question does more harm than a missing report.

So the rule is about news. A bot that needs an answer asks for it.

## What a bot does instead

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../../assets/quiet-dark.svg">
    <img alt="The chief sends work down. Leads and repo bots bring what is ready straight to the person, and write to the chief only when stuck or when a decision is needed. Everything else is a line in the log, and a script reads it for work that stopped." src="../../assets/quiet-light.svg" width="820">
  </picture>
</p>

| It has | It does |
|---|---|
| News | One line in the log, which wakes nobody |
| A result | Takes it straight to the person, where it works |
| A question that only the chief can answer, or something that only the chief can clear | Writes to the chief |
| Something a colleague was waiting for, or has to act on now | Writes to that colleague, once |

A ticket can also name what else the chief wants to be woken for. The US Army teaches its commanders the same: they name in advance what is worth a report, and each item is "directly tied to a decision" ([ADP 6-0](https://armypubs.army.mil/epubs/dr_pubs/dr_a/arn47032-adp_6-0-000-web-1.pdf)).

## The price

A quiet team hides a bot that stopped. This is the strongest argument against the rule.

Status messages wouldn't solve it. pstack warns that "status text and summaries can hide a stuck child" ([autopilot playbook](https://raw.githubusercontent.com/cursor/plugins/main/pstack/skills/poteto-mode/playbooks/autopilot-full.md)), and a bot that is stuck may not know it.

So something else has to look. `sweep` is a script that reads the log and the tickets, and lists what stands still:

```
Waiting for the chief
  0007, acme-api, 2027-03-04 16:40: decision: the export needs the tax number...

Started, and then no news
  0005, acme-web, 2027-03-01: Faster search
```

A question that nobody answered, or work that is stuck, comes up at the next sweep. Work that went silent comes up after two working days. Each thing is brought up once, and again only if it still stands days later. On most days there is nothing, and in a tool that can run a script before the model, such as OpenBot, no model runs on those days.

There are two things that the sweep can't see: a bot that writes `started` every day and gets nowhere, and a result that is wrong. The first shows up in the pull request, and the second is the verifier's job. Both are reasons to go on looking yourself.

## What changed

In the lab, the same simulated day went from 14 messages between the bots to 3, and none of the 3 went up. That is a small test, with [its own limits](../evaluation/README.md).
