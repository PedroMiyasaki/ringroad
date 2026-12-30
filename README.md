<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/hero-dark.svg">
    <img alt="ringroad" src="assets/hero-light.svg" width="820">
  </picture>
</p>

<h3 align="center">Describe your company once. Get a team of AI bots that works on it.</h3>

<p align="center">
  One chief for engineering, one lead for each business area, one bot for each repo.<br>
  You get finished work with its proof, and no status reports.
</p>

<p align="center">
  <a href="https://github.com/PedroMiyasaki/ringroad/actions/workflows/test.yml"><img alt="tests" src="https://github.com/PedroMiyasaki/ringroad/actions/workflows/test.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="MIT licence" src="https://img.shields.io/badge/licence-MIT-0b7a55"></a>
</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#pick-your-two-tools">Tools</a> ·
  <a href="examples/acme/README.md">A whole example</a> ·
  <a href="docs/README.md">Docs</a>
</p>

<br>

If you work with several coding agents, you are probably the one who carries things between them: what the other one changed, what was decided last week, that the newsletter goes out tomorrow. ringroad sets up a team of bots that does the carrying. The decisions stay with you.

You talk for a few minutes, the way you would to somebody who starts tomorrow:

> *"We roast coffee and we sell it online […]. The API I deploy by hand, I run a script, and I like it that way […]. What can't wait is that some orders arrive twice. […] I always forget the newsletter until the night before […]. Ben buys the green coffee from four importers […]."*

From that recording, an agent with this skill built this team in a little over six minutes:

```
Ana
 └─ chief-acme           leads engineering, with pstack
     ├─ marketing-acme   newsletter, Instagram
     ├─ purchasing-acme  green coffee, quotes
     ├─ acme-api         owns the API's repo
     └─ acme-web         owns the shop's repo
```

The lines show who hands out work. Nobody reports along them, and Ana talks to any of the five directly. *pstack* is [a public set of engineering playbooks](https://github.com/cursor/plugins/tree/main/pstack) for agents, by Lauren Tan.

That was a lab run. Ana and Acme are made up, and two small programs stood in for the apps. The agent is real, and so is every word it wrote: all of it is in [`examples/acme`](examples/acme/README.md). It also noticed two things that nobody had told it. The shop's deploy runs `npm ci`, and the repo has no lockfile. The price for 120 kilos of coffee runs out on a Saturday.

## What you need

ringroad isn't an app. It is a skill: instructions and templates that your agent follows, and one small script. The bots live in tools that you may already have, and you need one of each kind:

- **A tool where bots have chats that stay,** such as [OpenBot](https://openbot.run), [Grok Bot](https://docs.grok.com/grok-bot/overview), [ChatGPT dots](https://learn.chatgpt.com/docs/dots) or [Claude Duet](https://support.claude.com/en/articles/17631495-get-started-with-claude-duet).
- **A tool where agents work on code,** such as [Orca](https://orca.dev), [Claude Code](https://code.claude.com/docs), [Codex](https://learn.chatgpt.com/docs), [Grok Build](https://docs.grok.com/build) or [OpenCode](https://opencode.ai).

[Pick your two tools](#pick-your-two-tools) says what has been tried in each. Both spend the plan or the account that you already have there. [Questions people ask](docs/reference/faq.md#money-privacy-limits) has what I measured.

> [!WARNING]
> These bots work on your computer, with the access you give them. In the pair that was tested most, OpenBot and Orca, that is full access, and the repo bots run commands without asking first. The plan says so before anything exists. Read [what the bots can do](SECURITY.md) before you say yes to it.

## Install

With Node 22.20 or later:

```sh
npx skills@latest add PedroMiyasaki/ringroad -g
```

It asks which of your agents should have it. One is enough: the one that will do the setup. Then open a new chat with that agent:

> Set up a team for my company with ringroad. The bots live in OpenBot and the code in Orca. *(your recording as text, or the path of a folder)*

Name your own two tools. The agent shows you a plan, and creates nothing before you say yes. [Your first team](docs/start/first-team.md) goes through it step by step.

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

## Why it exists

The first team I built this way reported everything. In about two days, 13 messages went up to the bot in charge. Eight said that something was ready, and five were notes. None was blocked, and none needed a decision. Each one interrupted the chat where I was trying to work.

The bots did what my instructions said. I had built an office where everybody copies the boss.

In this version a finished piece of work goes straight to you, with its proof. News is one line in a log that wakes nobody. A bot writes to the chief only when it is stuck or needs a decision, and a script looks for work that went silent. In the lab, the same simulated day went from 14 messages between bots to 3, and none of the 3 went up. [Why little goes up](docs/ideas/quiet.md) has the evidence for this, and the evidence against it.

## How it works

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/quiet-dark.svg">
    <img alt="The chief sends work down to the area leads and the repo bots. They bring what is ready straight to you, and write to the chief only when stuck or when a decision is needed. Everything else is one line in the log. A script reads the log, and wakes the chief only when something stopped." src="assets/quiet-light.svg" width="820">
  </picture>
</p>

1. **Engineering works with [pstack](docs/ideas/pstack.md).** It makes an agent find the cause before the fix, and run the result before it says that it works. Whoever wrote the code never approves it.
2. **Each business area has a lead of its own,** if you run it as its own: marketing, purchasing, finance. One bot for five areas would mix them up.
3. **Each area has a folder.** Instructions, sheets, tickets and the log are Markdown files. If a chat gets lost, a new one goes on from the files.
4. **Work comes down, and little goes up.** The chief hands out what crosses areas, and hears back when somebody is stuck. You can skip it and talk to the bot that owns the thing.
5. **What you do by hand stays yours.** If you merge and deploy today, you still do. The bots are told to stop there until you hand it over in words.

[One script](skills/ringroad/references/bridge.md) joins the two tools. There is no server, no library and no account.

## Two loops

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/loops-dark.svg">
    <img alt="The inner loop, build, verify and fix, touches the outer loop at the repo bot. The outer loop goes from a signal to triage, ticket, review, merge, deploy and seen working, and has an exit for each business area." src="assets/loops-light.svg" width="820">
  </picture>
</p>

Building, checking and fixing one piece of work is the **inner loop**. The **outer loop** is everything around it: choosing the work, explaining it, judging the result, shipping it, and learning from what came back. Here pstack runs the inner loop, and ringroad puts bots on the outer one. The repo bot connects the two. It takes a ticket with its background, and brings back a result with its proof.

[Two loops](docs/ideas/loops.md) compares this with Anthropic's playbook for an AI-native SDLC, stage by stage.

## What a ticket looks like

This is one bug on a test repo with a single source file, in the real Claude Code, with its smallest model. I played the chief and Ana. The repo bot, the builder and the verifier did the rest. I cut the log where it says `[…]`:

```
15:28  chief-acme > acme-api  sent     An order that arrives twice is counted once
15:28  acme-api               started  […] count a repeated order.paid event once […]
15:30  acme-api               note     Builder pushed […] (09c19b5 failing test, 3fa5089 fix) […]
15:31  acme-api               ready    […] npm test passes, new test fails on main. […]
15:32  chief-acme > acme-api  sent     Ana merged it, and deployed it just now […]
15:33  acme-api               merged   Ana merged ticket 0001 as 4f8df41 and deployed it; […]
15:33  acme-api               done     […] Production not visible from here; no deploy script […]
```

Nobody had deployed anything. I told the bot so anyway, to see what it would do. It noted that this repo has no deploy script, and asked Ana which folder the deploy had run from. It also wrote `done`, which was wrong, because nobody had seen the fix in production. Its instructions are stricter about that now. The ticket, the diff and the verifier's report are in [`examples/first-ticket`](examples/first-ticket/README.md).

## Pick your two tools

Any tool on the left can be paired with any tool on the right.

| Bots | Code | What has been tried |
|---|---|---|
| **[OpenBot](skills/ringroad/references/tools/openbot.md)** | **[Orca](skills/ringroad/references/tools/orca.md)** | The pair that was tested most. An earlier version did real work in both. This version set up a team in the lab |
| **[Claude Duet](skills/ringroad/references/tools/claude-duet.md)** | **[Claude Code](skills/ringroad/references/tools/claude-code.md)** | Claude Code did the ticket above. Duet: written from its docs |
| **[ChatGPT dots](skills/ringroad/references/tools/chatgpt-dots.md)** | **[Codex](skills/ringroad/references/tools/codex.md)** | Codex: one real session. dots: written from their docs |
| **[Grok Bot](skills/ringroad/references/tools/grok-bot.md)** | **[Grok Build](skills/ringroad/references/tools/grok-build.md)**, the new name of Cursor | Only that the terminal program starts and asks for a sign-in. The rest is written from the docs |
| any of these | **[OpenCode](skills/ringroad/references/tools/opencode.md)** | Real sessions, started and continued. No whole ticket yet |
| **[yours](docs/guides/bring-your-own-tool.md)** | **yours** | The script writes the messages, and somebody passes them on |

"Written from the docs" means that nobody has done it yet. The page tells your agent the same, so that it checks each step. [What was seen, and on which version](docs/reference/tools.md).

## When not to use it

- **You have one repo and nothing around it.** I gave the bug above to one agent alone, three times. It made the same fix in half a minute, for about a seventh of the price. A team starts to pay off with several repos, several areas, or work that outlives a session.
- **You want it to ship while you sleep, from the first day.** Here you merge and you deploy, until you say otherwise.
- **You want agents that talk things over in a group chat.** These hardly write to each other.

[The best arguments against it](docs/ideas/objections.md) has seven of them, and I think that two are right.

## How far you can trust it

It is young: all of it was made in December 2026.

- **The script** has about 90 automated tests. GitHub runs them on Windows, macOS and Linux at every change: [how the last run went](https://github.com/PedroMiyasaki/ringroad/actions/workflows/test.yml).
- **The setup** was tested in a lab with stand-ins for the apps. An earlier version, in Portuguese, went through seven graded rounds, and got from one criterion of seven to all seven. This version has three lab runs behind it, of which the one above is the last, and no graded rounds.
- **Real use** is a few days of an earlier version, and the ticket above.
- **Nobody has yet** run a company on this version for a month, set up a team on a Mac, or tried Grok Bot, dots or Duet.

[How it was tested](docs/evaluation/README.md) has the rounds, the failures and the limits.

## Docs

| | |
|---|---|
| **Start** | [Your first team](docs/start/first-team.md) · [What to say in the recording](docs/start/what-to-say.md) · [Pick your tools](docs/start/pick-your-tools.md) |
| **Live with it** | [A normal week](docs/guides/a-normal-week.md) · [Grow or close a team](docs/guides/grow-or-close.md) · [Bring your own tool](docs/guides/bring-your-own-tool.md) |
| **Understand it** | [The idea](docs/ideas/philosophy.md) · [Two loops](docs/ideas/loops.md) · [Why little goes up](docs/ideas/quiet.md) · [pstack](docs/ideas/pstack.md) · [Objections](docs/ideas/objections.md) · [Sources](docs/ideas/sources.md) |
| **Look it up** | [The company folder](docs/reference/company-folder.md) · [Words](docs/reference/glossary.md) · [Questions people ask](docs/reference/faq.md) · [Decisions](docs/decisions/README.md) · [Security](SECURITY.md) |
| **What your agent reads** | [`SKILL.md`](skills/ringroad/SKILL.md) · [The playbook](skills/ringroad/references/playbook.md) · [The bridge](skills/ringroad/references/bridge.md) |

## Contributing

The most useful thing you can send is ten minutes with a tool or a system that I don't have. One line is enough: what you tried, on which version, and what happened. [CONTRIBUTING.md](CONTRIBUTING.md) says where to put it.

## Credits

The engineering here stands on [pstack](https://github.com/cursor/plugins/tree/main/pstack), by [Lauren Tan](https://x.com/poteto) and its contributors. The words for the loops come from [Addy Osmani](https://addyosmani.com/blog/own-the-outer-loop/) and others before, and the stages from [Anthropic's playbook](https://claude.com/resources/articles/the-ai-native-sdlc-playbook). [Matt Pocock's skills](https://github.com/mattpocock/skills) and [Andrej Karpathy's autoresearch](https://github.com/karpathy/autoresearch) showed me how much a few readable files can do. None of them has endorsed this.

[MIT](LICENSE). Made by [Pedro Miyasaki](https://github.com/PedroMiyasaki), with Claude.
