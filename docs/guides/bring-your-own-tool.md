# Bring your own tool

The nine tools with a page are the ones I could read about or try. The team needs little from a tool, so yours may work today. This guide has two parts: use it, then teach it to everybody else.

## Use it

1. **Hold your tool against the two lists** in [another-tool.md](../../skills/ringroad/references/tools/another-tool.md). One is for the bots' tool, the other for the coding tool. Each line says what to do when the tool can't.
2. **Tell your agent.** *"Set up my company with ringroad. The bots live in Hermes and the code in Zed."* It reads that page and your tool's own documentation, and tells you what will be different.
3. **Expect to carry more yourself.** The bridge doesn't know how to start your tool or how to write to it. It writes each message, and the chief or you pass it on. The company folder, the tickets, the log, the sweep and pstack work the same.

What you lose without a page is the delivery. What you keep is the team.

## Teach it to everybody else

A tool is two files, and neither one touches the rest.

| File | What it is | You need it |
|---|---|---|
| `skills/ringroad/references/tools/<tool>.md` | How the setup's steps are done there, under the same headings as the other pages | Always |
| `skills/ringroad/scripts/bridge/tools/<tool>.mjs` | How the bridge starts a session there, or how it writes to a bot | Only if the tool has a command line or an address that a program can call |

[The guide for the second file](../../skills/ringroad/scripts/bridge/tools/README.md) shows its shape, which is one object with few functions. `opencode.mjs` is the smallest example of a coding tool.

**Label what you know.** Every page opens with what was tried, on which version and which system, and with what was only read. That line is worth more than the rest of the page. "I read the docs and tried nothing" is a fine first version, if it says so.

**Prove one thing and send it.** A pull request with a page and one honest *tried* is welcome. [CONTRIBUTING.md](../../CONTRIBUTING.md) has the steps.
