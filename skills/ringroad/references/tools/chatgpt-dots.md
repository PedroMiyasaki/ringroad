# ChatGPT dots, for the bots

A [dot](https://learn.chatgpt.com/docs/dots) is one personal agent of ChatGPT's, with a cloud computer of its own and, when the person allows it, access to their computers. Its name in `team.json` is `chatgpt-dots`.

**Tried:** nothing. This page was written from the official docs, read on 30 December 2026. Check each step before the next, and tell the person that they are the first. What you learn is worth [a pull request](https://github.com/PedroMiyasaki/ringroad/blob/main/CONTRIBUTING.md).

## What shapes the team here

- **There is one dot for each person,** so the leads can't be separate agents. The dot is the chief, and each area gets a thread of its own that the dot starts and coordinates. The threads share one memory. What keeps them apart is the area's folder and its `lead.md`.
- **The dot starts Codex by itself:** it creates local tasks on a connected computer, goes on with them and reads their results.
- **No program can write to a dot** in a way the docs describe. What comes up waits in the log.
- **Two companies are two ChatGPT accounts,** because one dot has one memory.

If the person wants leads that are truly separate, with a memory each, say that a tool with many bots does that better: OpenBot or Grok Bot.

## The company folder

On a computer that is connected to the dot, such as `~/ringroad/<company>`. The person allows that connection once, in the app. The computer has to be on, with the ChatGPT app open.

## Ask for the yes

In the chat, as a message.

## Make the bots

1. Write `<engineering>/chief.md` and each `<area>/lead.md` in the company folder, from the templates.
2. The dot's custom instructions get one rule, which the person can give it in the chat: *For anything about Acme, read `<company folder>/engineering/chief.md` first, and work by it. It can change, so read it each time.*
3. For each area, the dot starts a thread named `<area>-<company>`, with this message: *You lead marketing at Acme. Read `<company folder>/marketing/lead.md` and work by it, now and every time you are called again.*

## The phrases for their texts

| In the templates | Here |
|---|---|
| How this tool writes to another bot | Ask the dot to pass it to that thread |
| How a turn ends silently | Not documented. Write: *say only "Nothing to decide" and stop* |

## The coding side

With Codex, set `"start": "chief"`. `down` then prints the message, and the dot gives it to a new Codex task in that repo, or to the task it already has for that ticket. With another coding tool on the same computer, the dot runs the bridge there, and the bridge starts the sessions.

## The way up, and the sweep

`"wake": "log"`. A saved schedule of the dot's, every hour of the working day: *Run `node "<company folder>/bridge" sweep`. If it prints "Nothing stopped", end without a message. Otherwise, for each line, see where it stands and help it go on, as `chief.md` says.* Every run costs a little. The person can stretch it to twice a day, and then a question waits longer.

## What only the person can do

Connect the computer and keep it on. Add custom rules for what the dot may do without asking. Install plugins.

## Taking it down

The person deletes the schedule, the threads and the rule in the dot's instructions. The docs say that single memories of a dot can't be deleted, so tell them that some of it may stay.
