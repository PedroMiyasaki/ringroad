# The idea

Give one agent one task in one repo, add a second agent that checks the result, and that works well today. Now take the same person with two repos, a newsletter, an importer whose price runs out on Friday and a customer who is waiting. The agents still do their part. The trouble is what lies between them, because all of it passes through one person: what matters today, who owns it, what was decided last week, who has to know.

ringroad gives that part to a team of bots. The decisions stay with you.

## The shape

| | Owns | Never does |
|---|---|---|
| **The person** | Product, architecture, the merge, the money, what goes outside | Carry news from one agent to another |
| **Chief** | The company's engineering: what comes first, what the work is, who gets it | Write code. Follow every step |
| **Area lead** | One business area, from the first idea to a draft that is ready for a yes | Engineering, or another area |
| **Repo bot** | One repo, from a ticket to a proven pull request, and on until it is seen working | Write the code itself. Deploy |
| **Builder, verifier** | One piece of work, then they are gone | Judge what they built themselves |

This is an ordinary org chart, on purpose. You already know how to work with people who each own something.

Two questions decide whether a bot should exist. Does this work come back, with a rhythm of its own? Does somebody have to answer for it? A repo passes: it has its own code, tests, history and way of going live. Marketing passes, if you run it every week. A Slack channel doesn't pass, and neither does "research".

## Five rules

**1. Engineering works with pstack.** You can only let go of a ticket if you trust what comes back. [pstack](https://github.com/cursor/plugins/tree/main/pstack), by Lauren Tan, is the best answer I know to what an agent has to do before you believe it: find the cause before the fix, make the smallest change that works, prove it on the real thing. The chief triages with it, the builder builds with it, and the verifier takes from it what counts as proof. [How it is used here](pstack.md).

**2. One lead for each business area.** An area has its own rhythm, its own people and its own rules about who approves. One bot with five areas mixes them, and then nobody answers for any of them.

**3. One folder for each area.** Chats get lost or grow too long, so whatever has to last goes in a file. The folder, the section in the sidebar and the bot have the same name, which makes them easy to find. [What is in it](../reference/company-folder.md).

**4. Work comes down and little goes up.** A bot writes to the chief when it is stuck or needs a decision. Everything else goes in a log that wakes nobody. [Why, and what it costs](quiet.md).

**5. What you do by hand stays yours.** If you deploy the API with a script today, you still do tomorrow. The bots prepare the deploy, tell you what changes, and look at the result. When you trust one kind of work, you hand it over in words.

## A bot is its files

Sessions end, contexts fill up, and tools change. A bot that lived only in its chat would be lost with it.

So a bot here is mostly what is written down: its instructions, its area's sheet, the tickets and the log. A new session that reads them can go on with the work. That is how the bots can move from one tool to another, and how two computers can share a team. It is also why a message has to say everything it needs, because no bot can see what another one remembers.

Some tools also give a bot a memory of its own. That one doesn't move with it, so what matters goes in the files.

The instructions are short for a reason. A bot with too many rules follows the rules instead of thinking. Each one gets its place, its people, its tools and the few things that must stop. A rule that nobody said and no file shows doesn't go in.

## What stays with you

> "Humans steer. Agents execute."
> [Ryan Lopopolo, OpenAI](https://openai.com/index/harness-engineering/)

You decide what the product is. You merge. You say yes to what can't be undone: a deploy, deleted data, money, a message to someone outside. You also answer for the result, because nobody else can.

## What this isn't

- **Not a framework.** There is no library to import and no server to run. It is instructions, templates and one small script.
- **Not a swarm.** The team is as big as the company you described, and a bot does nothing until somebody writes to it or a routine starts it.
- **Not a company without people.** Somebody has to decide what is worth doing.
- **Not cheap.** Several agents cost more than one. [The best arguments against all this](objections.md) have a page of their own.

## Read next

[Two loops](loops.md) puts this beside what others call the inner loop, the outer loop and the AI-native SDLC. [Why little goes up](quiet.md) has the evidence for the rule that people doubt most.
