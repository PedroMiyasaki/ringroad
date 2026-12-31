# The cycle, and its two loops

From an idea to something that people use, software goes through the same stages at nearly every company. What differs is who does each one, where it is written down, and where somebody has to say yes. ringroad asks you about that first, and builds a team that covers the whole cycle, your way.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../../assets/loops-dark.svg">
    <img alt="The outer loop goes through plan, design, test, deploy and maintain, and back to plan. The inner loop, where the code is built, touches it at the repo bot: write, verify, fix. The outer loop has an exit for each business area." src="../../assets/loops-light.svg" width="820">
  </picture>
</p>

## Six stages

The stages are those of Anthropic's [playbook for an AI-native SDLC](https://claude.com/resources/articles/the-ai-native-sdlc-playbook), and so is the rule that joins them: "Every stage commits an artifact the next stage can read."

| Stage | Who does it here | What it leaves behind | What waits for a person |
|---|---|---|---|
| **Plan** | You, with whoever decides at your company. The lead of an area writes the proposal, or the chief when it is engineering's own | An issue in your tracker, or a proposal in the area's folder | What gets built, and when |
| **Design** | The chief: which repos it touches, what passes between them, what could break, what would prove it | A brief for each repo bot. When it is hard to undo, the decision and its reason, where your company keeps those | Product and architecture |
| **Build** | A builder, with the pstack playbook for that kind of work | A small pull request, named your way | Nothing. It can be thrown away |
| **Test** | The builder's own tests and your CI. Then a verifier that wrote none of it runs the result | What it did and what it saw, in the pull request | The review, if your company has one |
| **Deploy** | Whoever does it today | The release, and a line in the log | The merge, and the release |
| **Maintain** | The repo bot looks at it live. The leads bring what customers and partners saw | `done` in the log, or a new issue, and it starts again | What to fix now, later or never |

At your company the table has names in it. This is Acme's, as [the setup wrote it](../../examples/acme/company/engineering/area.md#how-work-goes-here) after one recording:

| Stage | Who, here | What it leaves |
|---|---|---|
| Plan | Ben and Ana, every second Monday. Ben decides what goes in, Ana says what it costs | An issue in Linear, team ENG. Not in Linear, not built |
| Design | `chief-acme` drafts, Ana decides | The brief in `tickets/`. What is hard to undo gets an ADR in `acme-api/docs/adr`, in the same pull request |
| Build | The repo bot's builder | Branch `eng-142-short-name`, pull request `ENG-142: what changes`, under 300 lines without the generated ones, description filled in from the template |
| Test | The CI, then a verifier that wrote none of it, then one review by Ana, Theo or Lin, whoever didn't write it | What was run and what was seen, in the pull request |
| Deploy | Squash into main. See "Going live" | The release, and a line in the log |
| Maintain | The repo bot looks at it working. `support-acme` hears what offices saw | `done` in the log, or a new issue |

And this is [one feature going through all six](../../examples/first-feature/README.md).

There are three differences from Anthropic's playbook:

1. **Nobody approves the plan of a single repo.** There, an engineer accepts the plan before any code. Here the repo bot does, and the person sees the result with its proof. A change to the contract between two repos, or to data, money or access, still stops first.
2. **A verdict isn't an approval.** The verifier says what it saw, and the person merges. The playbook says the same: "Findings do not approve or block a PR on their own".
3. **There is no chief in the playbook.** Its advice for work across services is to "Give the spec one owner" ([Claxton, Krishna and Park](https://claude.com/resources/articles/the-path-to-an-ai-native-sdlc-where-and-how-to-start)). Here the chief is that owner.

## Two loops

**The inner loop** is build, check, fix. It happens inside one repo, on one piece of work, and it ends with proof.

**The outer loop** is everything around it: choosing the work, giving it context, sending it to its owner, judging the evidence, shipping it, and feeding what came back into the next piece of work. ringroad puts bots on that loop. A person still makes its decisions and answers for the results.

The words are older than agents, and nobody seems to know who said them first. The post that people cite says so itself.

- In 2018, the inner loop was "the iterative process that a developer performs when they write, build and debug code", and the outer loop was what came after the push, with "a lot of tax such as code reviews, scanning passes, binary signing, release pipelines and approvals" ([Mitch Denny](https://web.archive.org/web/20180107111725/https://mitchdenny.com/the-inner-loop/)).
- With agents, the line moved. Agents "run the inner execution loop. Engineers own the outer loop", wrote [Addy Osmani](https://addyosmani.com/blog/own-the-outer-loop/) in 2026. What crosses the line is proof: "The boundary between the two loops is evidence" ([Osmani](https://addyosmani.com/blog/software-factories/)).
- Between the two, Annie Vella saw a third: "a layer where engineers supervise AI doing what they used to do by hand". She calls it [the middle loop](https://annievella.com/posts/the-middle-loop/).
- Lauren Tan, who made pstack, looks at the outer loop as the supply of context: "if you don't have these triggers pulling information back into the inner loop, then you sort of have to play that role" ([interview](https://mwolf.dev/library/live-poteto-creator-of-pstack-on-shipping-1-000-s-of-pr-s-a-month-at-spacex/live-poteto-creator-of-pstack-on-shipping-1-000-s-of-pr-s-a-month-at-spacex.md), from a machine transcript).

Osmani and Tan describe the same line from its two sides. Context goes into the inner loop, and evidence comes out of it.

## Where the line runs here

It runs through the repo bot.

With its builder and its verifier, the repo bot is in the inner loop: it writes their specs, and compares their proof with what was asked. With the chief and the person, it is in the outer loop: it takes a ticket, and brings a result. That is why each repo has one, and why it doesn't write code. Whoever is busy building is badly placed to judge the result.

**pstack runs the inner loop** here. The chief uses it too, for what an engineer does before anyone builds: finding out, triage, design, the ticket. pstack can do more than that. It has playbooks for landing whole stacks of pull requests, and for running overnight, and you can use them inside a repo whenever you like.

## The rest of the outer loop isn't software

The cycle ends where the company does something other than ship. Somebody still has to tell the partners that a field changed, give support the words for the customer who was waiting, and prepare what the board will ask.

The area leads are for that part. What a lead needs from engineering becomes a ticket through the chief. When it is `done` in the log, the lead of the area that waited for it takes it from there.

## The name

A ring road takes traffic around the centre instead of through it. Here the centre is the inner loop, and the road around it has an exit for each area. By coincidence, Washington's ring road calls its two directions [the Inner Loop and the Outer Loop](https://en.wikipedia.org/wiki/Capital_Beltway).
