# 1. Files are the memory

**Decided:** December 2026

Everything that has to outlive a session is a file in the company's folder: who is who, how things stand, what was decided, what happened. What is only in a chat, or in a memory that a tool keeps for a bot, can be lost.

**What it replaced.** Each bot remembering its own part, and telling the others in messages.

**Why.** Sessions end and contexts fill up. No bot can see what another one remembers, so a decision in one chat doesn't exist for the rest. A file can be read by any tool, by a person in a text editor, and by the bot that replaces this one. It also makes the team portable: changing a tool means pointing the new one at the same folder.

**What it costs.** Someone has to keep the files true. Each has one owner for that, except the log, where everybody adds lines and nobody edits one. A sheet that nobody corrects becomes a confident lie, and [checking a team](../guides/grow-or-close.md#check-the-team) exists to find those.

**What would change it.** Tools in which different agents share a memory that a person can read, correct and take elsewhere.
