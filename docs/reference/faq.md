# Questions people ask

## Working with the team

**Do I have to talk to the chief?**
No. Open the bot that owns the thing and talk to it. The chief is for what crosses areas, for what comes first in engineering, and for when you don't know whom to ask.

**Will it deploy or merge by itself?**
The bots are told not to, until you hand it over in words. Work stops at a pull request that was verified. If a merge deploys your site by itself today, they treat that merge as a deploy, and it waits for you. This is an instruction and not a lock. [Security](../../SECURITY.md) says how to add the lock.

**What can an area lead do for me?**
From the first day it reads, researches, keeps the dates of its area, and writes drafts in its folder. To send the newsletter or to read a mailbox it needs that app, and you connect it in the bots' tool. Then it still sends only what you said yes to.

**How do I know what is going on if they don't report?**
Ask the chief, and it answers from the log. Or open `log.md`. What needs you reaches you without asking.

**What if a bot stops halfway?**
The sweep looks for that on weekday mornings. A question that nobody answered comes up at the next look. Work that went silent comes up after two working days. You can change both.

**A bot got something wrong. What do I do?**
Tell it, in its chat. If it is about how it works, it corrects its own instructions. If it is a fact, it corrects the sheet. Both are files, so you can also do it yourself.

**The chief's chat is filling up with news.**
Then some instruction still asks for it. Say *"check who writes to whom"*, and the chief looks for it.

## Setting it up

**Can I describe the company in my own language?**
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

- **Setting up a team of five,** in [the example](../../examples/acme/README.md): $1.11 with Claude Sonnet 5.6, and $0.39 more for the first runs of its three routines.
- **One small ticket,** in [the other example](../../examples/first-ticket/README.md#what-it-cost): 4 cents with Claude Haiku 5.5, for the repo bot, the builder and the verifier together. The same tokens would cost about $1.45 with Claude Opus 5.6.
- **The same fix by one agent alone:** less than 1 cent, with Haiku.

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
