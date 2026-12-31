# One ticket through the real Claude Code

[The two examples](../../examples/acme/README.md) ran beside stand-ins for the apps. This one didn't: Claude Code 2.1.358, with Claude Haiku 5.5, its smallest model, on Windows, on 30 December 2026. The question was whether the bridge, a repo bot, a builder and a verifier fit together in the real program. The repo is a test repo with one source file and one bug, and I played the chief and Ana.

## What happened

1. **The ticket went down** with one command, `down acme-api --work 0001`. It said what will be true, why, what would prove it and what not to touch.
2. **A builder** started in a worktree of its own. Its task opened with pstack's playbook for bug fixes, so a failing test came first, and then the fix: 13 new lines in two commits.
3. **A verifier** that had written none of it fetched the branch, ran the tests, put the old code back and watched the new test fail, looked for other callers, and tried five edge cases.
4. **The result went to Ana,** and not to the chief, four minutes after the ticket went down. It had the proof, and one question: what if the same order comes twice with different amounts? The builder had picked the first, and said that the data doesn't tell which is right.
5. **I merged it by hand,** and told the bot that it was merged and deployed. The second part wasn't true, and the bot noticed: *"This repo's `package.json` has no `deploy` script, only `test`. […] Confirm which folder it was, so we know what went live."*

Then it logged `done`, and **that was wrong.** `done` means that somebody saw it working in production, and nobody had. The instructions of the repo bots are stricter since then, and in [the feature](../../examples/first-feature/README.md) the bot looked before it said so.

## What it cost

The tokens are from the session files that Claude Code keeps, at the list prices of December 2026:

| Who | Calls to the model | Tokens read | Tokens written | Price |
|---|---|---|---|---|
| Repo bot | 20 | 930,913 | 11,951 | $0.026 |
| Builder | 12 | 293,626 | 5,185 | $0.009 |
| Verifier | 9 | 252,598 | 6,015 | $0.009 |
| **All of it** | **41** | **1,477,137** | **23,151** | **$0.043** |
| One agent alone, average of three runs | 6 | 125,459 | 2,644 | $0.006 |

More than nine tenths of what was read came from the cache, where it costs a tenth. The agent alone got the text of the ticket and nothing else, and fixed the bug three times out of three, each time with a failing test first. **For a bug like this one, a team is a waste.**

## What it doesn't show

One file, one obvious bug, no GitHub and no pull request. It shows that the parts fit together in the real tool, and that a small model follows them. It says nothing about a large repo.
