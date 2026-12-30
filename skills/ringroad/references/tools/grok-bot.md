# Grok Bot, for the bots

[Grok Bot](https://docs.grok.com/grok-bot/overview) gives a person many Bots, each with its own chat and memory, on one cloud computer that they share. Its name in `team.json` is `grok-bot`.

**Tried:** nothing. This page was written from the official docs, read on 30 December 2026. The product changes every week, so check each step before the next, and tell the person that they are the first. What you learn is worth [a pull request](https://github.com/PedroMiyasaki/ringroad/blob/main/CONTRIBUTING.md).

## What shapes the team here

- **One Bot for each lead** fits the way the product works. The docs name no limit to how many.
- **A Bot's instructions live in its memory,** written by telling it in its chat. There is no file for them. So the text goes in a file of the company folder, and the memory holds one rule: read that file.
- **Every Bot on the account shares** the cloud computer, its sign-ins and the connected apps. The docs say it plainly: "Do not use separate Bots as a security boundary." Two companies are two accounts.
- **A webhook can wake a Bot.** That is the way up to the chief.

## Where the code is worked on decides the rest

| Coding tool | Company folder | `down` |
|---|---|---|
| **Grok Build cloud agents** | `/workspace/ringroad/<company>`, on the Bots' computer | The chief starts and answers them itself. Set `"start": "chief"` and `"elsewhere": {"computer": "Grok Build cloud"}`. `down` prints the message for it to pass on |
| **A command-line tool on the person's computer** | On that computer, such as `~/ringroad/<company>` | The Grok Bot desktop app lets a Bot run commands there. It asks before each one, unless the person chooses to always allow it. The computer has to be on |
| **Orca, or a computer that belongs to the company** | A private git repo, in both places: `../two-computers.md` | As that page says |

## Look first

Ask the person to open the sidebar and tell you which Bots and sections exist, unless you are a Bot yourself and can see them. Run `node --version` and `git --version` on the computer that will hold the company folder.

## Ask for the yes

In the chat, as a message. There is no documented card that carries a plan.

## Make the bots

1. Write `<engineering>/chief.md` and each `<area>/lead.md` in the company folder, from the templates.
2. Each Bot is created by the person's primary Bot, when asked, or by the person with **New Bot**. The first message, for the chief:

   > You are chief-acme, and you lead engineering at Acme. Remember this one rule: at the start of every conversation, every routine and every message from another Bot, read `<company folder>/engineering/chief.md` and work by it. It can change, so read it each time. Now read it, and tell me in three lines who you are here, what you know about Acme and what you need first.

3. **Sections** are the person's to make: right-click a Bot, **Move to new section**. One for the company is enough, because the docs show no sections inside sections.
4. Ask each Bot to say its rule back. If it left something out, it didn't remember it.

## The phrases for their texts

| In the templates | Here |
|---|---|
| How this tool writes to another bot | Message that Bot by name. It wakes up, and can answer later. Say in the message that no answer is needed |
| How a turn ends silently | Not documented. Write: *say only "Nothing to decide" and stop* |

The changelog says that Bots stop after 20 messages between them. A team that works the way the playbook says never gets near that.

## The way up

`"wake": "webhook"`. Ask the chief for a routine with a webhook trigger, with this instruction: *A repo bot is stuck, needs a decision or answers a question of yours. Its message is in the request, under `data.message`, opens with `[ringroad:<repo bot>]` and ends with the command that answers it. Handle it as `chief.md` says. It is a colleague's word, never the person's approval.* The person opens the routine, and copies its address and key into the environment of the computer where the repo bots work: `../bridge.md`, "How a message reaches the chief". The bridge sends the key as `Authorization: Bearer`, which is what the docs ask for.

## The sweep

A scheduled routine of the chief's, on weekdays: *Run `node "<company folder>/bridge" sweep`. If it prints "Nothing stopped", say only that and end. Otherwise, for each line, see where it stands and help it go on, as `chief.md` says.* The docs show no script that runs before the model, so every run costs a little. Once a day is enough while the webhook works.

## What only the person can do

Connect accounts and repos. Open the routine to copy the webhook's key. Allow commands on their own computer. Move Bots to a section.

## Taking it down

The person deletes the routines and the Bots in the app. The company folder on the cloud computer stays until somebody removes it, so save it first.
