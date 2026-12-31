# Born with good practices

Somebody new learns two things in the first months of a job: how this company works, and how good work is done. A team that ringroad sets up starts with both. [What to say in the recording](../start/what-to-say.md) is about the first. This page is about the second: what people who build with agents every day have found out, and where each of those things lives in your team.

I didn't invent them. I read what these people wrote, and kept what a bot can really do and what you can check.

| Practice | Who says so | Where it lives in your team |
|---|---|---|
| **The whole cycle, and every stage leaves something for the next one** | Anthropic: "Every stage commits an artifact the next stage can read" ([Claxton](https://claude.com/resources/articles/the-ai-native-sdlc-playbook)) | Your engineering sheet says who plans, designs, builds, tests, deploys and maintains at your company, and what each one leaves: an issue, a brief, a pull request with its proof, a line in the log. [The cycle](loops.md) |
| **Find the cause, change little, prove it on the real thing** | [pstack](pstack.md), by Lauren Tan | Every ticket names a playbook of pstack's, and the bridge turns away one that doesn't. The builder's work opens with that playbook |
| **Whoever builds doesn't approve** | "the agent that judges a change is never the one that wrote it" ([pstack](https://raw.githubusercontent.com/cursor/plugins/main/pstack/docs/guide/06-verify-and-ship.md)). Separating the two "proves to be a strong lever" ([Rajasekaran, Anthropic](https://www.anthropic.com/research/harness-design-long-running-apps)) | The verifier is a fresh session that wrote none of the code. It runs the pull request as it stands, and tries to break it |
| **What reaches a person is evidence** | "The boundary between the two loops is evidence" ([Addy Osmani](https://addyosmani.com/blog/software-factories/)) | *Ready* comes with what was run and what was seen. *Done* means that somebody saw it working in production |
| **Coordinate or build, never both** | "It doesn't do the work itself. It delegates" ([Lauren Tan](https://mwolf.dev/library/live-poteto-creator-of-pstack-on-shipping-1-000-s-of-pr-s-a-month-at-spacex/live-poteto-creator-of-pstack-on-shipping-1-000-s-of-pr-s-a-month-at-spacex.md), from a machine transcript) | The chief writes no code, and neither does a repo bot. Its builder does |
| **One owner, and one writer at a time** | "multi-agent systems work best today when writes stay single-threaded" ([Walden Yan, Cognition](https://cognition.com/blog/multi-agents-working)) | One bot for each repo, one piece of work at a time in it, and one bot that leads when a change needs two repos |
| **Give context, not orders** | "what you want is to provide context instead" (Lauren Tan, in the same interview) | A brief says what will be true afterwards, why, and what would prove it. How to build it belongs to whoever builds |
| **Little goes up** | "Every page should be actionable" ([Google's SRE book](https://sre.google/sre-book/monitoring-distributed-systems/)) | A bot writes to the chief when it is stuck or needs a decision. The rest is one line in a log. [Why, and what it costs](quiet.md) |
| **Files are the memory** | For an agent, "anything it can't access in-context while running effectively doesn't exist" ([Ryan Lopopolo, OpenAI](https://openai.com/index/harness-engineering/)) | What everyone at your company knows stands in every bot's instructions, and goes along to each builder and verifier. The rest is in [one folder](../reference/company-folder.md) |
| **No more at once than you can review** | "The practical ceiling is how many streams one person can review properly" (Claxton, in the playbook above) | Small pull requests, one batch for each repo, and two repos in parallel to start with |
| **Script what is fixed** | On watching production, "detection stays entirely deterministic, with no model involved" (the same playbook) | Messages, the log, the check and the sweep are one script. It calls no model and costs no tokens |
| **People stay accountable** | "Humans remain accountable for every decision that requires judgment" (the same playbook) | You merge, you release, you say yes to what can't be undone. The team never has more authority than you have |
| **Trust grows by kind of work** | First "People prompt", then "People approve", then "People set limits and/or policies" ([Claxton, Krishna and Park, Anthropic](https://claude.com/resources/articles/the-path-to-an-ai-native-sdlc-where-and-how-to-start)) | Work stops at a pull request until you say otherwise, for one repo or one kind of work at a time |

Your bots read the same list in their own words, in [the playbook](../../skills/ringroad/references/playbook.md#the-practices). It lies in your team's folder, so you can change it. Where your company does something another way, the company wins. Two things don't bend: that a result comes with proof, and that a person says yes where one has to.

## How much to believe

Most of these people work at companies that sell agents, and several at the same one. [Sources](sources.md) says who, and what each text can and can't carry. "Little goes up" is the one I had to test myself, because nobody had measured it, and it isn't Lauren Tan's: in pstack's own autopilot, the agents that own pull requests report at set points.

## What isn't on the list

- **A meeting between bots.** I found nothing that says it helps, and a good deal that says it doesn't.
- **A bot for each role:** one that plans, one that codes, one that tests. Split like that, "the subagents spent more tokens on coordination than on actual work" ([Phillips, Anthropic](https://claude.com/resources/articles/building-multi-agent-systems-when-and-how-to-use-them)). Here the split is by what somebody owns: a repo, or an area.
- **An agent that merges by itself from the first day.** You can hand that over later, in words.
