# Your first team

From nothing to the first pull request. Count on ten minutes of your own time: a recording, a yes, and about three clicks. The agent does the rest. In the lab that took it another six to ten minutes.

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

## 2. Say what the company is

Record a voice note, as if you were explaining the company to somebody who starts tomorrow. Five minutes is plenty. [What to say](what-to-say.md) has a short list, and it helps to look at it first.

Any app that turns speech into text will do. A page you already wrote works as well, and so does a folder of documents.

## 3. Hand it over

Open a new chat with an agent that has the skill, in either of your two tools, and send:

> Set up a team for my company with ringroad. The bots live in OpenBot and the code in Orca. This is my recording:
>
> *(the transcript, or the path of the file)*

Name your own two tools. If you leave them out, the agent looks at what you have, and asks if it can't tell.

## 4. Read the plan

Nothing exists yet. The agent shows who it wants to create, what each bot can reach, what runs on a clock, where work stops, and what it assumed. This is the moment to say *"that is too many"* or *"purchasing isn't an area, Ben does that"*.

Three lines deserve a second look:

- **What the bots may do without asking.** Coding tools differ a lot in this.
- **Who merges and who deploys.** It should say *you*, wherever it is you today.
- **What it assumed.** An assumption that you let pass becomes a fact in a sheet.

Say yes, or say what to change.

## 5. Do your clicks

Near the end you get one list: a sign-in, a switch, a bot that only you may create. Each one says where it is and what it opens. The agent then looks whether they worked.

## 6. Read the hand-over

One message says what was tried, what still waits for you, and how to start. If it says that something wasn't tried, believe it.

## 7. Send the first ticket

Write to the chief, in your own words:

> The welcome mail goes out twice when somebody signs up again. Can you get that fixed?

You see little for a while. The chief finds the cause, writes a ticket, and hands it to the bot of that repo. That one has it built and then checked by a session that didn't build it. The next thing you hear should be a pull request, with what was run and what came out.

Start with something small that you would recognise as right or wrong at a glance. The first ticket tests the team more than it tests the code.

## 8. Close the loop

Merge it, and deploy it the way you always do. Then tell the repo bot *"it's out"*. It looks at the live thing, and logs `done`.

## When something is off

| What you see | What to do |
|---|---|
| The setup stopped halfway | Say *"continue with Acme"*. The sheet knows where it stood |
| You want to look for yourself | `node "<company folder>/bridge" check`. It changes nothing, and prints a way out beside each problem |
| A bot says that it can't reach another one | The same command. It is nearly always a click that didn't land |
| A bot doesn't know something about your company | Tell it. It corrects its sheet |
| Too many messages in the chief's chat | Say *"check who writes to whom"* |

## Next

[A normal week](../guides/a-normal-week.md) shows what living with a team is like. [Grow or close a team](../guides/grow-or-close.md) is for when the company changes.
