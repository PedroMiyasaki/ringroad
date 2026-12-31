# The idea

An agent that joins your company knows how to code and nothing about you. It doesn't know what you answer for, that an account isn't a person, that the API goes out before the web, or who has to say yes. So you tell it, in every chat, and you carry what one agent did to the next.

A good company doesn't work like that with people. Somebody new gets a place in the org chart, colleagues, a week of explanations, and the way work is done there. After that nobody has to repeat it.

ringroad does the same with agents. You describe your job once, and you get a team: an org chart of bots that starts out knowing the company, works the way the company works, and follows the practices of people who are good at this. The decisions stay with you.

## The shape

| | Owns | Never does |
|---|---|---|
| **You** | What your job lets you decide. The merge, the release, what goes out in your name | Carry news from one agent to another |
| **Chief** | Engineering, from an idea to something seen working: what the work is, how it is cut up, who gets it | Write code. Follow every step |
| **Area lead** | One business area you look after, from the first idea to a draft that is ready for a yes | Engineering, or another area |
| **Repo bot** | One repo, from a brief to a proven pull request, and on until it is seen working | Write the code itself. Deploy |
| **Builder, verifier** | One piece of work, then they are gone | Judge what they built themselves |

This is an ordinary org chart, on purpose. You already know how to work with people who each own something.

It follows your job, not your company's departments. If you lead engineering and look after the partners, the team has engineering and partners in it, and no marketing. Two questions decide whether a bot should exist. Does this work come back, with a rhythm of its own? Do you have to answer for it? A repo passes: it has its own code, tests, history and way of going live. Support passes, if its hard part lands on your desk every week. A Slack channel doesn't pass, and neither does "research".

## Born with two things

**What your company knows.** Four to seven lines that anybody there would call obvious and that a newcomer gets wrong: what a word means, what never happens, what was decided and why, what went wrong once. They stand in every bot's own instructions, word for word, and they go along to each session that builds or checks. When one changes, a script says which bots still have the old one.

**How good teams work.** The cycle from plan to maintain, a verifier that didn't write the code, proof with every result, one owner for each repo, few messages. [Each practice, who found it out, and where it lives in your team](practices.md).

The rest is in one folder of plain files: how work goes at your company, stage by stage and by name; the people, the systems, the repos and what passes between them; a sheet for each area.

## Six rules

**1. The company's way wins.** Your tracker, your reviews, your release days. A bot's pull request passes through the same hands as anybody's, and a bot never has more authority than the person it works for.

**2. Engineering works with pstack.** You can only let go of a ticket if you trust what comes back. [pstack](https://github.com/cursor/plugins/tree/main/pstack), by Lauren Tan, is the best answer I know to what an agent has to do before you believe it: find the cause before the fix, make the smallest change that works, prove it on the real thing. The chief designs with it, the builder builds with it, and the verifier takes from it what counts as proof. [How it is used here](pstack.md).

**3. One lead for each business area.** An area has its own rhythm, its own people and its own rules about who approves. One bot with five areas mixes them, and then nobody answers for any of them.

**4. One folder for each area.** Chats get lost or grow too long, so whatever has to last goes in a file. The folder, the section in the sidebar and the bot have the same name, which makes them easy to find. [What is in it](../reference/company-folder.md).

**5. Work comes down and little goes up.** A bot writes to the chief when it is stuck or needs a decision. Everything else goes in a log that wakes nobody. [Why, and what it costs](quiet.md).

**6. What you do by hand stays yours.** If you cut the release yourself today, you still do tomorrow. The bots prepare it, tell you what changes, and look at the result. When you trust one kind of work, you hand it over in words.

## A bot is its files

Sessions end, contexts fill up, and tools change. A bot that lived only in its chat would be lost with it.

So a bot here is mostly what is written down: its instructions, its area's sheet, the tickets and the log. A new session that reads them can go on with the work. That is how the bots can move from one tool to another, and how two computers can share a team. It is also why a message has to say everything it needs, because no bot can see what another one remembers.

Some tools also give a bot a memory of its own. That one doesn't move with it, so what matters goes in the files.

The instructions are short for a reason. A bot with too many rules follows the rules instead of thinking. Each one gets its company, its place, its people, its tools and the few things that must stop. A rule that nobody said and no file shows doesn't go in.

## What stays with you

> "Humans steer. Agents execute."
> [Ryan Lopopolo, OpenAI](https://openai.com/index/harness-engineering/)

You decide what your job lets you decide, and take the rest to whoever decides it. You merge. You say yes to what can't be undone: a release, deleted data, money, a message to someone outside. You also answer for the result, because nobody else can.

## What this isn't

- **Not something that solves today's bug.** The setup builds the team and starts no work. The first piece goes in through your tracker, like any other.
- **Not a framework.** There is no library to import and no server to run. It is instructions, templates and one small script.
- **Not a swarm.** The team is as big as the job you described, and a bot does nothing until somebody writes to it or a routine starts it.
- **Not a company without people.** Somebody has to decide what is worth doing.
- **Not cheap.** Several agents cost more than one. [The best arguments against all this](objections.md) have a page of their own.

## Read next

[The cycle, and its two loops](loops.md) goes through the six stages, and puts them beside what others call the inner loop, the outer loop and the AI-native SDLC. [Born with good practices](practices.md) has the sources of what every team starts with. [Why little goes up](quiet.md) has the evidence for the rule that people doubt most.
