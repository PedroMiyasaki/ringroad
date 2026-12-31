# Your first team

From nothing to the first pull request. Count on ten minutes of your own time: a recording, a yes, and a few clicks. The agent does the rest. In the lab that took it another six to twelve minutes.

## Before you start

- **A tool for the bots and a tool for the code.** If you have one of them, start with that. [Pick your tools](pick-your-tools.md) helps with the other.
- **Node 22.20 or later, and git.** `node --version` tells you.
- **Your repos on this computer,** if you have any. `gh`, signed in, lets the bots open pull requests.

## 1. Install the skill

```sh
npx skills@latest add PedroMiyasaki/ringroad -g
```

It asks which of your agents should have it. One is enough: the one that will do the setup. `-g` puts it in your home folder, so it works from any project.

OpenBot keeps its own library of skills. Send this to the agent that will do the setup:

> Install the skill in the folder `skills/ringroad` of https://github.com/PedroMiyasaki/ringroad. Copy that folder into your workspace, save it with `openbot.create_skill`, delete the copy, and tell me if it worked.

The [README](../../README.md#install) has the other ways, tool by tool.

## 2. Say how you work there

Record a voice note, as if you were explaining your job to a good colleague who starts on Monday: what you answer for, how an idea gets to production, which systems you use, and what everybody there has to know. Five to ten minutes is plenty. [What to say](what-to-say.md) has a short list, and it helps to look at it first.

Any app that turns speech into text will do. A page you already wrote works as well, such as the one you give to new people, and so does a folder of documents.

## 3. Hand it over

Open a new chat with an agent that has the skill, in either of your two tools, and send:

> Set up a team for my job with ringroad. The bots live in OpenBot and the code in Orca. This is my recording:
>
> *(the transcript, or the path of the file)*

Name your own two tools. If you leave them out, the agent looks at what you have, and asks if it can't tell.

## 4. Read the plan

Nothing exists yet. The agent shows the org chart, what all of them start out knowing, who does each stage from an idea to production, what runs on a clock, what each bot can reach, and what it assumed. This is the moment to say *"that is too many"* or *"that isn't how it works here"*.

Four lines deserve a second look:

- **What everyone knows.** Every bot will act on these lines, every day. If one is wrong, now is the cheapest time to say so.
- **Who reviews, who merges and who releases.** It should say what you do today.
- **What the bots may do without asking.** Coding tools differ a lot in this.
- **What it assumed.** An assumption that you let pass becomes a fact in a sheet.

Say yes, or say what to change.

## 5. Do your clicks

Near the end you get one list: a sign-in, a switch, your tracker's connection, a bot that only you may create. Each one says where it is and what it opens. The agent then looks whether they worked.

## 6. Read the hand-over

One message says what was tried, what still waits for you, and how to start. If it says that something wasn't tried, believe it.

No work has started. If you mentioned a bug or an idea in the recording, the message says where it was written down.

## 7. Send in the first piece of work

Take it from where work comes from at your company. With a tracker, pick a small issue and write to the chief:

> Take ENG-203 to a pull request.

Without one, say it in your own words:

> Add a line to acme-api's README on how to run the tests, as a pull request.

You see little for a while. The chief looks at what it touches, writes a brief, and hands it to the bot of that repo. That one has it built, and then checked by a session that didn't build it. The next thing you hear should be a pull request, with what was run and what came out.

Start with something small that you would recognise as right or wrong at a glance. The first piece of work tests the team more than it tests the code.

## 8. Close the loop

Have it reviewed the way you always do. Merge it, and release it the way you always do. Then tell the repo bot *"it's out"*. It looks at the live thing, and logs `done`.

## When something is off

| What you see | What to do |
|---|---|
| The setup stopped halfway | Say *"continue with Acme"*. The sheet knows where it stood |
| You want to look for yourself | `node "<company folder>/bridge" check`. It changes nothing, and prints a way out beside each problem |
| A bot says that it can't reach another one | The same command. It is nearly always a click that didn't land |
| A bot gets something wrong that everybody at your company knows | Tell it, and say that all of them should know. [One line, in every bot](../guides/grow-or-close.md#teach-the-team-something) |
| Too many messages in the chief's chat | Say *"check who writes to whom"* |

## Next

[A normal week](../guides/a-normal-week.md) shows what living with a team is like. [Grow or close a team](../guides/grow-or-close.md) is for when your job or the company changes.
