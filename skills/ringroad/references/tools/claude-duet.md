# Claude Duet, for the bots

[Claude Duet](https://support.claude.com/en/articles/17631495-get-started-with-claude-duet) is one Claude for each account, in the cloud, with a main thread and channels. Its name in `team.json` is `claude-duet`.

**Tried:** nothing. This page was written from the official docs, read on 30 December 2026. Of the four tools for bots, this one asks for the most changes. Check each step before the next, and tell the person that they are the first. What you learn is worth [a pull request](https://github.com/PedroMiyasaki/ringroad/blob/main/CONTRIBUTING.md).

## What shapes the team here

- **There is one Duet for each account.** Channels are separate threads that share one memory. Anthropic's own tutorial says that some people keep one for each client or area.
- **Duet has no documented terminal, git or files that stay,** and it can't add a source code folder. So it can't run the bridge or read the company folder.
- **It does start Claude Code sessions,** writes to them and follows them. A Claude Code session can run the bridge and read the folder. That is how this pair works.
- **No program can write to Duet.** What comes up waits in the log.
- **Availability:** not for plans billed in the EEA, the United Kingdom or Switzerland. **Two companies are two accounts.**

## Two ways to build it

**Duet and a desk.** The simplest one. The company folder is a private git repo, cloned on the computer where Claude Code runs. One Claude Code session in it, named `desk-<company>`, reads the sheets and runs the bridge for the chief. Duet's main thread is the chief, and each area is a channel. The person tells Duet once, as a standing rule: *For anything about Acme you are chief-acme. Hand it to the Claude Code session `desk-acme`, which has your instructions in `engineering/chief.md`, and bring me what it needs from me.* The desk works by `chief.md` and, for an area, by that area's `lead.md`.

**Claude projects.** [Projects](https://code.claude.com/docs/en/claude-projects), in public beta, are closer to separate leads: each has its own instructions, up to 16,000 characters, its own memory and its own threads, and one project can write to another. One for each area, one for engineering, one for each repo. They work with repos on github.com only, and the docs show no way to create one from a script, so each is a few clicks for the person. Duet can start them and write to them.

Start with the first one. Move an area to a project when it needs a memory of its own.

## Ask for the yes

In the chat, as a message.

## The phrases for their texts

| In the templates | Here |
|---|---|
| How this tool writes to another bot | From the desk, leave a line in the log and end with what Duet has to pass on. Between projects, ask Claude to tell the other project |
| How a turn ends silently | Not documented. Write: *say only "Nothing to decide" and stop* |

## The coding side

`"code": "claude-code"`, on the computer where the desk runs. The desk runs `down`, and the bridge starts one background session for each piece of work. The person sees all of them in `claude agents`.

## The way up, and the sweep

`"wake": "log"`. A routine of Duet's, a few times a day: *Ask the session `desk-acme` to run the sweep, and tell me only what needs me.* Every run costs a little.

## What only the person can do

Start the desk once in the folder and trust it. Choose which sessions and projects Duet may read and act on. Set the standing rule. Create projects.

## Taking it down

The person deletes the rule, the routine and the channels. `claude stop` ends the desk.
