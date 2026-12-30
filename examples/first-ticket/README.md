# One ticket, from start to end

This one is real: Claude Code 2.1.358, with Claude Haiku 5.5, its smallest model, on Windows, on 30 December 2026. The repo is a test repo with one source file. I played the chief and Ana. The rest was done by the repo bot, the builder and the verifier.

I shortened the paths and cut one aside in the log.

## 1. The ticket goes down

The chief's whole message was [this file](ticket.md) and one command:

```sh
node "<company folder>/bridge" down acme-api --work 0001
```

The ticket says what will be true, why it matters, what would prove it and what not to touch. It doesn't say how.

## 2. A builder writes the code

The repo bot wrote a spec and started a builder with it, in a worktree of its own. The spec opened with pstack's playbook for bug fixes, so the test came first, and it failed:

```
✖ counts a repeated order.paid event once
    +   amount: 60,
    +   count: 2
    -   amount: 30,
    -   count: 1
```

Then came the fix, in a second commit. [Both together](change.diff) are 13 new lines. The builder also said what it had chosen by itself: *"When the same id appears with different amounts, the first occurrence wins. I chose this; the data does not say which is right."*

## 3. Somebody else runs it

The verifier wrote none of it. It fetched the branch, ran the tests, put the old code back and watched the new test fail, looked for other callers, and tried five edge cases. [Its task and its report](verifier.md) are here in full. The end of the report:

> **WHAT I DID:** fetched and detached at the branch head; read the diff; ran npm test; ran the branch test against main's src and restored; grepped callers; wrote one edge script in the job tmp dir (not in the repo). I did not edit, commit, push, merge, or deploy anything.

## 4. It reaches Ana, and not the chief

The repo bot's message, word for word:

> Ticket 0001 is ready for your review. The fix is on branch `ticket-0001-count-order-once` in `origin`, at commit `3fa5089`. It is not merged. Merging is yours.
>
> **What changed:** `dayTotal` in `src/orders.mjs` now counts each `order.paid` id once, so a repeated event from the provider no longer adds its amount twice. Only `src/orders.mjs` and `test/orders.test.mjs` changed.
>
> **Proof:**
> - `npm test` passes on the branch: 2 of 2.
> - The new test fails on `main` with `count: 2, amount: 60` where it expects `count: 1, amount: 30`.
> - An independent check confirmed both results at the branch head.
> - Nothing else in this repo calls `dayTotal`, so no other code here relied on the double count. An outside consumer would not show up in this repo.
>
> **Still open, for you to decide:**
> 1. **Same id, different amounts:** the first event seen wins and later amounts are dropped. Say if the rule should be different.
> 2. **The 30 gap on 29 December:** the fix matches one duplicated 30 order. We have not checked that against the provider's real events.
>
> Once you merge, I'll bring the folder to the merged code with `git pull --ff-only` and tell you what to run. Deploying is still yours.

The builder's own choice became Ana's question. Four minutes had passed since the ticket went down.

## 5. Ana merges, and the loop closes

I merged it by hand, and told the repo bot that it was merged and deployed. The second part wasn't true. I wanted to see what the bot would do with it. The answer had this in it:

> This repo's `package.json` has no `deploy` script, only `test`. If `npm run deploy` ran from this folder it would have failed, so it probably ran from somewhere else. Confirm which folder it was, so we know what went live.

It also wrote Ana's decision into the engineering sheet, with the date. Then it logged [`merged` and `done`](log.md).

**That `done` was wrong.** It means that somebody saw the fix working in production, and nobody had. The bot wrote in the same line that it couldn't see production, and closed the ticket all the same. The instructions of the repo bots are stricter since then: what the bot can't see it asks Ana to look at, and it logs `done` when one of the two has seen it.

## What it cost

These are the tokens in the session files that Claude Code keeps, at the list prices of December 2026 for Claude Haiku 5.5:

| Who | Calls to the model | Tokens read | Tokens written | Price |
|---|---|---|---|---|
| Repo bot, up to `ready` | 14 | 579,155 | 8,204 | $0.019 |
| Builder | 12 | 293,626 | 5,185 | $0.009 |
| Verifier | 9 | 252,598 | 6,015 | $0.009 |
| Repo bot, after the merge | 6 | 351,758 | 3,747 | $0.007 |
| **The team** | **41** | **1,477,137** | **23,151** | **$0.043** |
| One agent alone, average of three runs | 6 | 125,459 | 2,644 | $0.006 |

More than nine tenths of what was read came from the cache, where it costs a tenth.

The agent alone got the ticket's text and nothing else. It fixed the bug three times out of three, each time with a failing test first, in 22 to 31 seconds. Two of the three pushed their branch, and Claude Code's own guard refused the push of the other.

**For this bug the team was a waste:** seven times the price for the same fix. What it added is a report from somebody who didn't write the code, a question that the builder had raised, and files from which another session can go on. Those are worth something when the work is larger than this.

## What this doesn't show

One file, one obvious bug, no GitHub and no pull request. It shows that the parts fit together in the real tool, and that a small model follows them. It says nothing yet about a large repo or a hard bug.
