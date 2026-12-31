# Sources

Everything these pages lean on, with what each one can carry. All of it was read on 30 December 2026. A script compared every quote with a saved copy of its page.

**Mind who is speaking.** Many of these come from companies that sell agents. Addy Osmani works on Claude Code at Anthropic. Garg, Morris and the retreat report come from Thoughtworks. Several people from one company are one voice.

## The loops

Used in [The cycle, and its two loops](loops.md).

| Source | What it says |
|---|---|
| [Mitch Denny, 2018](https://web.archive.org/web/20180107111725/https://mitchdenny.com/the-inner-loop/) | The inner loop, and the tax that starts after it. It says that it doesn't know who coined the term |
| [Addy Osmani, July 2026](https://addyosmani.com/blog/own-the-outer-loop/) | Agents run the inner loop, engineers own the outer one |
| [Addy Osmani, July 2026](https://addyosmani.com/blog/software-factories/) | What crosses between them is evidence |
| [Annie Vella, March 2026](https://annievella.com/posts/the-middle-loop/) | The middle loop: supervising what you used to do by hand |
| [Lauren Tan, October 2026](https://mwolf.dev/library/live-poteto-creator-of-pstack-on-shipping-1-000-s-of-pr-s-a-month-at-spacex/live-poteto-creator-of-pstack-on-shipping-1-000-s-of-pr-s-a-month-at-spacex.md) | The outer loop as the supply of context. A machine transcript of an interview, which I read and didn't watch |

## The AI-native SDLC

| Source | What it says | Where it is used |
|---|---|---|
| [Louis Claxton, Anthropic, August 2026](https://claude.com/resources/articles/the-ai-native-sdlc-playbook) | Six stages, each leaving a file that the next one reads | [The cycle](loops.md#six-stages), [practices](practices.md) |
| [Claxton, Krishna and Park, December 2026](https://claude.com/resources/articles/the-path-to-an-ai-native-sdlc-where-and-how-to-start) | Where to start, one owner for a spec that crosses services, and how trust grows | The cycle, practices |
| [Ryan Lopopolo, OpenAI, February 2026](https://openai.com/index/harness-engineering/) | "Humans steer. Agents execute." And what an agent can't see doesn't exist for it | [The idea](philosophy.md), practices |

## Quiet

Used in [Why little goes up](quiet.md).

| Source | What it carries | What it doesn't |
|---|---|---|
| [Kim et al., 2026](https://arxiv.org/html/2512.08296) | After about 0.39 messages per turn, more messages stop helping. Agents that never talk do worst | It counts all messages between agents, not reports to a lead |
| [Rahul Garg, July 2026](https://martinfowler.com/articles/orchestrator-tax.html) | What two status checks did to one lead's context | One session |
| [Hadfield et al., Anthropic, June 2025](https://www.anthropic.com/research/multi-agent-research-system) | Early agents distracted each other with updates | No number |
| [Zhang et al., 2024](https://arxiv.org/html/2410.02506) | Removing some of the links between agents raised scores | GPT-3.5, short questions |
| [Cemri et al., 2025](https://arxiv.org/html/2503.13657) | How multi-agent systems fail. Not asking is far more common than not telling | Seven systems of 2024 and 2025 |
| [Google's SRE book](https://sre.google/sre-book/monitoring-distributed-systems/) | People stop reading alerts that come too often | People, not models |
| [US Army, ADP 6-0, 2026](https://armypubs.army.mil/epubs/dr_pubs/dr_a/arn47032-adp_6-0-000-web-1.pdf) | Commanders name in advance what is worth a report | People, not models |
| [Claude Code docs, costs](https://code.claude.com/docs/en/costs.md) | Every request sends the whole conversation again | It says nothing about quality |

## Against

[The best arguments against it](objections.md) cites these: [Kim et al., 2026](https://arxiv.org/html/2512.08296), [Gao et al., 2025](https://arxiv.org/abs/2505.18286), [Cara Phillips, Anthropic, January 2026](https://claude.com/resources/articles/building-multi-agent-systems-when-and-how-to-use-them), [Cemri et al., 2025](https://arxiv.org/html/2503.13657), [Diane Sarkis, Anthropic, October 2026](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop), [Addy Osmani, May 2026](https://addyosmani.com/blog/orchestration-tax/) and [Wilson Lin, Cursor, January 2026](https://cursor.com/blog/scaling-agents).

## Behind the design

These shaped what is here. [Born with good practices](practices.md) quotes the first two.

| Source | What I took from it |
|---|---|
| [Prithvi Rajasekaran, Anthropic, March 2026](https://www.anthropic.com/research/harness-design-long-running-apps) | Agents praise their own work. A separate judge is a strong remedy, and it can cost more than it gives on work the model already does well |
| [Walden Yan, Cognition, April 2026](https://cognition.com/blog/multi-agents-working) | Reviewers that share no context with the builder find bugs that the builder can't see. One writer at a time works best |
| [Nicholas Carlini, Anthropic, February 2026](https://www.anthropic.com/research/building-c-compiler) | Sixteen agents on one problem fixed the same bug and overwrote each other. So a repo here has one owner |
| [Wilson Lin, Cursor, February 2026](https://cursor.com/blog/self-driving-codebases) | A coordination file that many agents write in goes wrong. Each file here has one writer, except the log, which only grows |
| [Toyota, jidoka and andon](https://global.toyota/en/company/vision-and-philosophy/production-system/) | "People need only respond when there is an abnormality" |
| [Melvin Conway, 1968](https://www.melconway.com/Home/Committees_Paper.html) | "a design effort should be organized according to the need for communication" |
| [Kief Morris, March 2026](https://martinfowler.com/articles/exploring-gen-ai/humans-and-agents.html) | Loops inside loops, and which ones people should stay in |
| [Thoughtworks retreat, February 2026](https://www.thoughtworks.com/content/dam/thoughtworks/documents/report/tw_future%20_of_software_development_retreat_%20key_takeaways.pdf) | Where engineering work is going, by people who do it |

## Credit

pstack is by [Lauren Tan](https://x.com/poteto) and its contributors, under the MIT licence. ringroad's rule that little goes up is not theirs.
