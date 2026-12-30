# Two loops

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../../assets/loops-dark.svg">
    <img alt="The inner loop, build and verify inside one repo, sits inside the outer loop: signal, triage, ticket, review, merge, deploy, seen working. The repo bot stands on the line between them." src="../../assets/loops-light.svg" width="820">
  </picture>
</p>

**The inner loop** is build, check, fix. It happens inside one repo, on one piece of work, and it ends with proof.

**The outer loop** is everything around it: choosing the work, giving it context, sending it to its owner, judging the evidence, and feeding what came back into the next piece of work. ringroad puts bots on that loop. A person still makes its decisions and answers for the results.

## Where the words come from

They are older than agents, and nobody seems to know who said them first. The post that people cite says so itself.

- In 2018, the inner loop was "the iterative process that a developer performs when they write, build and debug code", and the outer loop was what came after the push, with "a lot of tax such as code reviews, scanning passes, binary signing, release pipelines and approvals" ([Mitch Denny](https://web.archive.org/web/20180107111725/https://mitchdenny.com/the-inner-loop/)).
- With agents, the line moved. Agents "run the inner execution loop. Engineers own the outer loop", wrote [Addy Osmani](https://addyosmani.com/blog/own-the-outer-loop/) in 2026. What crosses the line is proof: "The boundary between the two loops is evidence" ([Osmani](https://addyosmani.com/blog/software-factories/)).
- Between the two, Annie Vella saw a third: "a layer where engineers supervise AI doing what they used to do by hand". She calls it [the middle loop](https://annievella.com/posts/the-middle-loop/).
- Lauren Tan, who made pstack, looks at the outer loop as the supply of context: "if you don't have these triggers pulling information back into the inner loop, then you sort of have to play that role" ([interview](https://mwolf.dev/library/live-poteto-creator-of-pstack-on-shipping-1-000-s-of-pr-s-a-month-at-spacex/live-poteto-creator-of-pstack-on-shipping-1-000-s-of-pr-s-a-month-at-spacex.md), from a machine transcript).

Osmani and Tan describe the same line from its two sides. Context goes into the inner loop, and evidence comes out of it.

## Where the line runs here

It runs through the repo bot.

With its builder and its verifier, the repo bot is in the inner loop: it writes their specs, and compares their proof with what was asked. With the chief and the person, it is in the outer loop: it takes a ticket, and brings a result. That is why each repo has one, and why it doesn't write code. Whoever is busy building is badly placed to judge the result.

**pstack runs the inner loop** here. The chief uses it too, for what an engineer does before anyone builds: finding out, triage, design, the ticket. pstack can do more than that. It has playbooks for landing whole stacks of pull requests, and for running overnight, and you can use them inside a repo whenever you like.

## Beside the AI-native SDLC

Anthropic's [playbook for an AI-native SDLC](https://claude.com/resources/articles/the-ai-native-sdlc-playbook) goes through six stages, and this repo follows its rule for joining them: "Every stage commits an artifact the next stage can read."

| Stage | Who does it here | What it leaves behind | Loop |
|---|---|---|---|
| **Plan** | The person says what and why. The lead of the area writes the proposal, or the chief when it is engineering's own | A proposal, in the area's folder | Outer |
| **Design** | The chief decides what is true afterwards, what would prove it and where it stops. When two repos share a contract, one of them leads | A ticket | Outer |
| **Build** | The repo bot writes the spec. A builder writes the code | A branch, with its tests | Inner |
| **Test** | A verifier that wrote none of it runs the result | What it did and what it saw | Inner |
| **Deploy** | The person merges, and deploys the way they do today | The merge, and a line in the log | Outer |
| **Maintain** | The repo bot looks at it live. A signal from production or from a customer goes to the chief | `done` in the log, or a new ticket | Outer, back to Plan |

There are three differences:

1. **Nobody approves the plan of a single repo.** In Anthropic's playbook an engineer accepts the plan before any code. Here the repo bot does, and the person sees the result with its proof. A change to the contract between two repos, or to data, money or access, still stops first.
2. **A verdict isn't an approval.** The verifier says what it saw, and the person merges. Anthropic's playbook says the same: "Findings do not approve or block a PR on their own".
3. **There is no chief in the playbook.** Its advice for work across services is to "Give the spec one owner" ([Claxton, Krishna and Park](https://claude.com/resources/articles/the-path-to-an-ai-native-sdlc-where-and-how-to-start)). Here the chief is that owner.

## The rest of the outer loop isn't software

The AI-native SDLC ends where the company does something other than ship. Somebody still has to write the newsletter that announces the feature, get the supplier's signature, and answer the customer who reported the bug.

The area leads are for that part. An idea of marketing's becomes a ticket through the chief. When a fix is `done` in the log, the lead of the area that waited for it writes to the customer.

## The name

A ring road takes traffic around the centre instead of through it. Here the centre is the inner loop, and the road around it has an exit for each area. By coincidence, Washington's ring road calls its two directions [the Inner Loop and the Outer Loop](https://en.wikipedia.org/wiki/Capital_Beltway).
