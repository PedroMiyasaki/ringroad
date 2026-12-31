<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/hero-dark.svg">
    <img alt="ringroad" src="assets/hero-light.svg" width="820">
  </picture>
</p>

<h3 align="center">An org chart of AI agents for the company you work at.</h3>

<p align="center">
  Describe your job there once: what you answer for, how work goes from an idea to production,<br>
  what everybody has to know. Your agent builds the team for it, and the team starts out knowing it.
</p>

<p align="center">
  <a href="https://github.com/PedroMiyasaki/ringroad/actions/workflows/test.yml"><img alt="tests" src="https://github.com/PedroMiyasaki/ringroad/actions/workflows/test.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="MIT licence" src="https://img.shields.io/badge/licence-MIT-0b7a55"></a>
</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#what-you-describe-and-what-you-get">What you get</a> ·
  <a href="#from-an-idea-to-production">The cycle</a> ·
  <a href="examples/acme/README.md">A whole team</a> ·
  <a href="docs/README.md">Docs</a>
</p>

<br>

https://github.com/user-attachments/assets/7543f30f-1450-4eed-8f45-92d5ead99f51

<p align="center">
  <sub>How one person's job becomes a team of agents, and how that team takes an idea to production. 70 seconds, no sound.</sub>
</p>

<br>

An agent that joins your company can code and knows nothing about you. It doesn't know what you answer for, who has to say yes, or what went wrong last March. So you explain it again in every chat, and you carry what one agent did to the next one.

ringroad does with agents what a good company does with people. Everyone gets a place in the org chart, what the company knows, and a way to work.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/org-dark.svg">
    <img alt="An org chart. You are at the top, with your job at the company. Under you a chief, who leads engineering. Under the chief one lead for each area you look after, here partners and support, and one bot for each repo, here acme-api, acme-web and acme-infra. Every one of them is born with two things: what your company knows, and how good teams work with agents." src="assets/org-light.svg" width="820">
  </picture>
</p>

## What you describe, and what you get

You talk for five to ten minutes, as you would to a good colleague who starts on Monday:

> *"I'm the head of engineering, and I report to Marta, who's the CEO. What's mine is the code, that it works, and how we build it. What we build isn't only my call. […] Everything lives in Linear […]. Staging happens by itself when it's merged. Production doesn't. I cut the release by hand […] and never in the first week of the month, because that's when the invoices go out. […] Then there are two things I look after that aren't code. […] Roasters are partners, never customers […]."*

| You say | The team gets |
|---|---|
| Your job, and what isn't yours | A chief and leads with your authority, and not a bit more |
| How work goes from an idea to production: who decides, the tracker, reviews, releases | The same way, stage by stage, with your people's names in it |
| What else you look after | One lead for each of those areas |
| The repos | One bot for each, that owns it and never writes the code itself |
| What everyone there knows: words, rules, decisions, what went wrong once | The same lines in every bot's instructions, and in front of every agent that builds or tests |
| How you like to work | How they talk to you, and when they don't |

That is Ana, from [the example](examples/acme/README.md), and this is the team that came out:

```
Ana, head of engineering
 └─ chief-acme         leads engineering, from an idea to seen working in production
     ├─ partners-acme  the roasters: their keys, test orders and docs
     ├─ support-acme   what the support team can't answer, and the summary they get on Fridays
     ├─ acme-api       a repo: subscriptions, orders, billing
     ├─ acme-web       a repo: what the offices use
     └─ acme-infra     a repo: Terraform, on AWS
```

All six carry the same seven lines about Acme, word for word. And the first thing that the plan asked Ana to check was something the recording didn't have: in one of the repos, a merge goes straight to production.

They start out with a second thing too, which is how good engineering teams work with agents: [proof with every result, a verifier that didn't write the code, one owner for each repo, small changes, few messages](docs/ideas/practices.md). Each of these comes from somebody who found it out, and the page says who. The bots that do engineering follow [pstack](docs/ideas/pstack.md), Lauren Tan's playbooks for building software with agents.

## From an idea to production

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/loops-dark.svg">
    <img alt="The outer loop goes through plan, design, test, deploy and maintain, and back to plan. The inner loop, where the code is built, touches it at the repo bot: write, verify, fix. The outer loop has an exit for each business area." src="assets/loops-light.svg" width="820">
  </picture>
</p>

You say how your company does each stage, and the team covers all six, with your people in their places:

| Stage | Who | What it leaves for the next one |
|---|---|---|
| **Plan** | You, with whoever decides there | The issue, in your tracker |
| **Design** | The chief: which repos it touches, what could break | A brief for each repo bot, and the decision when it is hard to undo |
| **Build** | A builder, which the repo bot starts and which is gone afterwards | A small pull request |
| **Test** | Your CI, a verifier that wrote none of it, and the review you have today | What was run, and what was seen |
| **Deploy** | Whoever does it today | The release |
| **Maintain** | The repo bot looks at it live. The leads bring what customers saw | *Done*, or a new issue |

What gets built, what is merged and what goes live stays with people, and the issues stay where they are. [The cycle](docs/ideas/loops.md) says where this comes from, and why the repo bot stands where the two loops meet.

## One feature, all the way

Ana gave that team [one issue](examples/first-feature/README.md): an office that closes for the summer can pause its coffee. Two hours and thirty-eight minutes later it was in production, in two repos, and somebody had seen it working there. On the way:

| Who | What came of it |
|---|---|
| **The chief** read the repos before it handed out work | It asked where the boxes are planned. That job ran on a server, and its code was in no repo |
| **A verifier** ran what a builder had called finished | A pause "until further notice" made that job plan a box every night, for a day that doesn't exist |
| **One of Ana's engineers** used the page the way an office does | With the API down, the button saved nothing and said nothing. A verifier had passed that page a minute before |
| **The page's bot** met a fault that wasn't in its repo | It went up, as the only decision of the day. The chief settled it, and Ana said what goes out first |

Ana merged and released, as Acme has always done it. All of it cost $8.25 with the smallest Claude model, which is thirty times what one agent alone spends on the same issue. And Ana got far too many messages, which [has changed since](docs/evaluation/README.md#what-the-last-run-changed). The page has every word, and also [what one agent alone made of it](examples/first-feature/README.md#one-agent-alone) and [what I would tell the team to change](examples/first-feature/README.md#what-i-would-tell-it-to-change).

## Install

With Node 22.20 or later:

```sh
npx skills@latest add PedroMiyasaki/ringroad -g
```

It asks which of your agents should have it. One is enough: the one that will do the setup. Then open a new chat with that agent:

> Set up a team for my job with ringroad. The bots live in OpenBot and the code in Orca. *(your recording as text, or the path of a folder)*

Name your own two tools. The agent shows you the org chart and the rest of the plan, and creates nothing before you say yes. It starts no work either: the first piece goes in when you say so. [Your first team](docs/start/first-team.md) goes through it step by step, and [what to say](docs/start/what-to-say.md) has the eight things worth telling it.

<details>
<summary><b>OpenBot</b></summary>

Send this to the agent that will do the setup:

> Install the skill in the folder `skills/ringroad` of https://github.com/PedroMiyasaki/ringroad. Copy that folder into your workspace, save it with `openbot.create_skill`, delete the copy, and tell me if it worked.

</details>

<details>
<summary><b>Claude Code</b>, as a plugin</summary>

```sh
claude plugin marketplace add PedroMiyasaki/ringroad
claude plugin install ringroad@ringroad
```

</details>

<details>
<summary><b>Codex</b>, as a plugin</summary>

```sh
codex plugin marketplace add PedroMiyasaki/ringroad
codex plugin add ringroad@ringroad
```

These two lines come from Codex's docs. Nobody has run them for this repo yet.

</details>

<details>
<summary><b>Grok Build</b>, the new name of Cursor</summary>

```sh
grok plugin install PedroMiyasaki/ringroad --trust
```

In the Agents Window, according to its docs: **Customize**, **From GitHub Repository**.

</details>

<details>
<summary><b>By hand</b>, or for any other agent</summary>

Copy the folder [`skills/ringroad`](skills/ringroad) to wherever your agent keeps its skills. It has no dependencies. The script in it needs Node 18.3 or later.

</details>

> [!WARNING]
> These bots work on your computer, with the access you give them. In the pair that was tested most, OpenBot and Orca, that is full access, and the repo bots run commands without asking first. The plan says so before anything exists. Read [what the bots can do](SECURITY.md) before you say yes to it.

## Pick your two tools

ringroad isn't an app. It is a skill: instructions and templates that your agent follows, and [one small script](skills/ringroad/references/bridge.md) that joins two tools you may already have. There is no server, no library and no account. The chief and the area leads live in a tool where bots have chats that stay. The repo bots live where agents work on code. Any tool on the left can be paired with any tool on the right.

| Bots | Code | What has been tried |
|---|---|---|
| **[OpenBot](skills/ringroad/references/tools/openbot.md)** | **[Orca](skills/ringroad/references/tools/orca.md)** | The pair that was tested most. An earlier version did real work in both. This version set up a team in the lab, and that team took a feature to production there |
| **[Claude Duet](skills/ringroad/references/tools/claude-duet.md)** | **[Claude Code](skills/ringroad/references/tools/claude-code.md)** | Claude Code: [one bug-fix ticket](docs/evaluation/claude-code.md), from start to end. Duet: written from its docs |
| **[ChatGPT dots](skills/ringroad/references/tools/chatgpt-dots.md)** | **[Codex](skills/ringroad/references/tools/codex.md)** | Codex: one real session. dots: written from their docs |
| **[Grok Bot](skills/ringroad/references/tools/grok-bot.md)** | **[Grok Build](skills/ringroad/references/tools/grok-build.md)**, the new name of Cursor | Only that the terminal program starts and asks for a sign-in. The rest is written from the docs |
| any of these | **[OpenCode](skills/ringroad/references/tools/opencode.md)** | Real sessions, started and continued. No whole ticket yet |
| **[yours](docs/guides/bring-your-own-tool.md)** | **yours** | The script writes the messages, and somebody passes them on |

"Written from the docs" means that nobody has done it yet. The page tells your agent the same, so that it checks each step. [What was seen, and on which version](docs/reference/tools.md). Both tools spend the plan or the account that you already have there, and [this is what I measured](docs/reference/faq.md#money-privacy-limits).

## Why it stays quiet

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/quiet-dark.svg">
    <img alt="The chief sends work down to the area leads and the repo bots. They bring what is ready straight to you, and write to the chief only when stuck or when a decision is needed. Everything else is one line in the log. A script reads the log, and wakes the chief only when something stopped." src="assets/quiet-light.svg" width="820">
  </picture>
</p>

The first team I built this way reported everything. In about two days, 13 messages went up to the bot in charge. Eight said that something was ready, and five were notes. None was blocked, and none needed a decision. I had built an office where everybody copies the boss.

In this one, finished work goes straight to you, with its proof. News is one line in a log that wakes nobody. A bot writes to the chief only when it is stuck or needs a decision, and a script looks for work that went silent. In the lab, the same simulated day went from 14 messages between bots to 3, and none of the 3 went up. [Why little goes up](docs/ideas/quiet.md) has the evidence for this, and the evidence against it.

## When not to use it

- **You have one repo, and nothing else to look after.** One coding agent, and a second one that checks the result, do that for less.
- **You want one thing done today.** One agent alone built the feature above too, for 3% of the price. [What it couldn't do](examples/first-feature/README.md#one-agent-alone) was ask Ana first.
- **You want something that decides for you.** The team stops where your job stops. What gets built, what is merged and what goes live waits for a person.
- **You need a wall, and not a rule.** The bots are told what to leave alone, and nothing locks them out. For that, [use branch rules, or a computer of their own](SECURITY.md).

[The best arguments against it](docs/ideas/objections.md) have a page of their own, with what I think is left of each.

## How far you can trust it

It is young: all of it was made in December 2026.

| | |
|---|---|
| **Used** | An earlier version ran real work of mine for a few days, in the real OpenBot and the real Orca |
| **Tried in a lab** | This version set up [the team above](examples/acme/README.md), and that team took [the feature](examples/first-feature/README.md) to production. The agents, the code, git and every word are real. Ana's company is made up, and stand-ins played OpenBot, Orca, GitHub and Linear |
| **Tested by a machine** | The script that joins the two tools, on Windows, macOS and Linux, at every change |
| **Not yet** | A month of it, or a company that isn't mine. If yours is the first, [tell me how it went](https://github.com/PedroMiyasaki/ringroad/issues) |

[How it was tested](docs/evaluation/README.md) has the rounds, the numbers, and what went wrong on the way.

## Docs

| | |
|---|---|
| **Start** | [Your first team](docs/start/first-team.md) · [What to say in the recording](docs/start/what-to-say.md) · [Pick your tools](docs/start/pick-your-tools.md) |
| **Live with it** | [A normal week](docs/guides/a-normal-week.md) · [Grow or close a team](docs/guides/grow-or-close.md) · [Bring your own tool](docs/guides/bring-your-own-tool.md) |
| **Understand it** | [The idea](docs/ideas/philosophy.md) · [Born with good practices](docs/ideas/practices.md) · [The cycle](docs/ideas/loops.md) · [Why little goes up](docs/ideas/quiet.md) · [pstack](docs/ideas/pstack.md) · [Objections](docs/ideas/objections.md) · [Sources](docs/ideas/sources.md) |
| **Look it up** | [The company folder](docs/reference/company-folder.md) · [Words](docs/reference/glossary.md) · [Questions people ask](docs/reference/faq.md) · [Decisions](docs/decisions/README.md) · [Security](SECURITY.md) |
| **What your agent reads** | [`SKILL.md`](skills/ringroad/SKILL.md) · [The playbook](skills/ringroad/references/playbook.md) · [The bridge](skills/ringroad/references/bridge.md) |

## Contributing

The most useful thing you can send is ten minutes with a tool or a system that I don't have. One line is enough: what you tried, on which version, and what happened. [CONTRIBUTING.md](CONTRIBUTING.md) says where to put it.

## Credits

The engineering here stands on [pstack](https://github.com/cursor/plugins/tree/main/pstack), by [Lauren Tan](https://x.com/poteto) and its contributors. The stages come from [Anthropic's playbook for an AI-native SDLC](https://claude.com/resources/articles/the-ai-native-sdlc-playbook), and the words for the loops from [Addy Osmani](https://addyosmani.com/blog/own-the-outer-loop/) and others before. [Matt Pocock's skills](https://github.com/mattpocock/skills) and [Andrej Karpathy's autoresearch](https://github.com/karpathy/autoresearch) showed me how much a few readable files can do. None of them has endorsed this.

[MIT](LICENSE). Made by [Pedro Miyasaki](https://github.com/PedroMiyasaki), with Claude.
