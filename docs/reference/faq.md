# Questions people ask

## You, your job and your company

**Does it start working on my backlog?**
No. The setup builds the team and starts nothing. If you mention a bug or an idea in the recording, it is written down where it belongs, and the hand-over says where. The first piece of work goes in when you say so.

**I'm not the boss. Can I still have a team?**
Yes. The team works inside your job. What you decide, it prepares up to your yes. What somebody else decides still goes to them, and you carry it. Say in the recording who decides what.

**Other people work in the same repos.**
Their issues, branches and pull requests stay theirs. A bot's pull request goes through the same review as anybody's, and the sheets say whose.

**We use Linear, Jira or GitHub Issues. Does that change?**
No. The issues stay there, with your states and your names for them. The chief writes a brief for the repo bot, a file with the issue's key for its name, and the branch and the pull request carry the key. To read your tracker, the bots' tool needs its connection, which is one of your clicks. Until then you paste the issue.

**How does a bot know our rules?**
You say them once. What everyone at the company has to know goes in every bot's instructions, word for word, and along to each session that builds or tests. The rest is in sheets that they read. When a rule changes, [you tell one bot](../guides/grow-or-close.md#teach-the-team-something).

**Where do the bots' ways of working come from?**
From people who build with agents every day: Lauren Tan's pstack, Anthropic's playbook for an AI-native SDLC, Addy Osmani, Google's SRE book and others. [Born with good practices](../ideas/practices.md) says what comes from whom.

## Working with the team

**Do I have to talk to the chief?**
No. Open the bot that owns the thing and talk to it. The chief is for what crosses areas, for what comes first in engineering, and for when you don't know whom to ask.

**Will it deploy or merge by itself?**
The bots are told not to, until you hand it over in words. Work stops at a pull request that was verified. If a merge deploys your site by itself today, they treat that merge as a deploy, and it waits for you. This is an instruction and not a lock. [Security](../../SECURITY.md) says how to add the lock.

**What can an area lead do for me?**
From the first day it reads, researches, keeps the dates of its area, and writes drafts in its folder. To read your support desk or to send a message it needs that app, and you connect it in the bots' tool. Then it still sends only what you said yes to.

**How do I know what is going on if they don't report?**
Ask the chief, and it answers from the log. Or open `log.md`. What needs you reaches you without asking.

**What if a bot stops halfway?**
The sweep looks for that on weekday mornings. A question that nobody answered comes up at the next look. Work that went silent comes up after two working days. You can change both.

**A bot got something wrong. What do I do?**
Tell it, in its chat. If it is about how it works, it corrects its own instructions. If it is a fact, it corrects the sheet. If all of them should know, say that too, and it becomes a line in every bot. All of these are files, so you can also do it yourself.

**The chief's chat is filling up with news.**
Then some instruction still asks for it. Say *"check who writes to whom"*, and the chief looks for it.

## Setting it up

**Can I describe my job in my own language?**
Yes. The bots, the sheets and the tickets come out in your language. The playbook stays in English, and the bots read it in English. Most of the tests were done in Portuguese.

**I have one repo. Is this for me?**
Probably not yet. One coding agent and a second one that checks it do that job for less. A team pays off from the second repo, or from the first business area.

**Does it need pstack?**
Yes, for the engineering bots. [Engineering with pstack](../ideas/pstack.md) says why. If it isn't on your computer, the plan says so, and your yes is what downloads it. After that it changes only when you [ask for a newer one](../guides/grow-or-close.md#bring-pstack-up-to-date).

**What does it put on my computer?**
The skill, one folder for the company, and pstack in `~/.local/share/pstack` if you didn't have it. The bots are created in the tools you chose. There is no background service of its own, and it sends no telemetry.

**Does it work without GitHub?**
Yes. Work then ends at a branch and not at a pull request, and you merge it by hand.

**Windows, macOS, Linux?**
Windows is where it was set up and tried. The automated tests also run on macOS and Linux. Nobody has reported a setup there yet, so be the first and [tell me how it went](https://github.com/PedroMiyasaki/ringroad/issues).

## Money, privacy, limits

**What does it cost?**
ringroad is free. The bots spend the plan or the API account that your tools use, and a team spends more than one agent does. I measured three things, at the list prices of December 2026:

- **Setting up a team of six,** in [the example](../../examples/acme/README.md): $1.27 with Claude Sonnet 5.6, and $0.17 more for the first run of its Friday summary.
- **One feature across two repos,** from the issue to production, in [the other example](../../examples/first-feature/README.md#what-it-cost): $8.25 with Claude Haiku 5.5, the smallest model. The same tokens would cost about $80 with Claude Opus 5.6. One agent alone took 19 to 32 cents with Haiku for the same issue, and [made other mistakes](../../examples/first-feature/README.md#one-agent-alone).
- **One small bug,** [in one file](../evaluation/claude-code.md#what-it-cost): 4 cents with Haiku for the repo bot, the builder and the verifier together, and less than 1 cent for one agent alone.

Nobody has measured a whole week. Between tickets, three things spend: the routines that you add, a look around that Orca's bots do by themselves every 4 hours and that you can switch off, and the sweep. In OpenBot the sweep runs no model on a day when nothing stopped. In the other three tools for bots, each look is a short run.

**Where do my company's data go?**
Into a folder on your computer, and to the models that your two tools use. The bridge talks to those tools, to git, and to nothing else.

**Can two companies share a computer?**
They get two folders and two teams, and neither knows about the other. That is tidiness. Agents on one computer can still open each other's files. For real isolation, give a company its own computer, its own virtual machine or its own account.

**What can the bots do without asking me?**
That depends on the tool, and the plan says it before anything exists. In Orca's default mode, for instance, a bot runs commands and edits files without asking.

**What about passwords?**
Never in a file, a chat or a ticket. A sheet says what a key is called and where it is kept. If you say one in the recording, it is copied nowhere, and the agent tells you to change it.

**How do I remove it?**
Say *"close Acme's team"*. The agent shows you what goes and what stays before it touches anything. To remove the skill, run `npx skills@latest remove ringroad -g`.

## About the project

**Why "ringroad"?**
A ring road takes traffic around the centre instead of through it. Here the centre is the work on the code, and nothing has to pass through the chief to get from one side to the other.

**Is it a framework?**
No. It is instructions, templates, and a script with no dependencies. You can read all of it in an hour, and change any of it.

**Can I use it at work, or sell what I build with it?**
Yes. It is under the [MIT licence](../../LICENSE). So is pstack.
