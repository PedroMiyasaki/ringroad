# The verifier

The task that the repo bot gave it, and its report. Both are word for word, except for shortened paths.

## The task

````text
Read C:/Users/ana/.local/share/pstack/pstack/skills/poteto-mode/worker.md before anything else.

Then read C:/Users/ana/ringroad/acme/bridge/pstack.md, which says what pstack's Cursor names are called in your tool.
Then read C:/Users/ana/.local/share/pstack/pstack/skills/principle-prove-it-works/SKILL.md, C:/Users/ana/.local/share/pstack/pstack/skills/principle-test-behavior-not-implementation/SKILL.md and C:/Users/ana/.local/share/pstack/pstack/skills/blast-radius/SKILL.md: what counts as proof, and where a change breaks something else.
You wrote none of this change, and you fix nothing. Run it at its current head, and say what you did and what you saw.

CONTEXT: Repo is C:/Users/ana/code/acme-api, a plain git folder, remote `origin` (a local bare repo, no GitHub). Ticket 0001: dayTotal in src/orders.mjs must count a repeated order.paid event (same event sent twice by the payment provider) once. The builder pushed branch `ticket-0001-count-order-once` to origin.

STEPS:
1. In your worktree: `git fetch origin`, then check out the branch at its current head: `git checkout --detach origin/ticket-0001-count-order-once`. Record `git rev-parse HEAD` and confirm it matches `git rev-parse origin/ticket-0001-count-order-once`.
2. Read the diff vs main: `git diff main...HEAD --stat` and the full diff. Confirm only src/orders.mjs and test/orders.test.mjs changed.
3. Run `npm test` and keep the full output verbatim.
4. Check the proof: confirm the new test asserts behavior (dayTotal output for a repeated event), not internals. Check that the test would have failed on main: run `git stash` is NOT allowed to change the branch; instead run the test file against main's src via a temp copy: `git show main:src/orders.mjs > <a temp dir in $CLAUDE_JOB_DIR/tmp>/orders.mjs` is not needed; simply run `git checkout main -- src/orders.mjs` in your worktree, run `npm test`, record the result, then `git checkout HEAD -- src/orders.mjs` to restore. Report both results verbatim.
5. Blast radius: grep the repo for every caller/import of dayTotal and the order.paid event type, and say whether any other code depends on the old behavior (duplicates counted twice). Report findings only.
6. Edge checks, run as a one-off node script placed in $CLAUDE_JOB_DIR/tmp (not in the repo): (a) empty events list returns { count: 0, amount: 0 }; (b) same id with different amounts — report what the code returns, do not judge it; (c) an order.created duplicate is ignored. Report the actual outputs.

Do not edit, commit, or push anything. Do not merge or deploy. Leave the worktree clean (restore src/orders.mjs as in step 4).

REPORT: verdict PASS or FAIL against the ticket proof ("npm test passes, with a new test that fails on today's code"), the verbatim npm test output, the main-vs-branch results, the blast-radius findings, the edge-check outputs, and what you did, one line per step. Anything broken goes first.
````

## The report

````text
VERDICT: PASS against the ticket proof ("npm test passes, with a new test that fails on today's code"). Nothing broken at this head.

STEPS
1. Fetched origin, detached at origin/ticket-0001-count-order-once. HEAD = origin/ticket-0001-count-order-once = 3fa5089aba9fc5a906fd4e633a377dc6e51b0635 (main = 584a3bc). Commits on branch: 09c19b5 "test(orders): add failing test for repeated order.paid event", 3fa5089 "fix(orders): count a repeated order.paid event once".
2. `git diff main...HEAD --stat`: src/orders.mjs (+5/-1), test/orders.test.mjs (+8). Only the two allowed files changed.
3. npm test at HEAD (verbatim):
```
> test
> node --test

✔ adds up the paid orders of a day (4.8421ms)
✔ counts a repeated order.paid event once (0.5725ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 351.0388
```
exit 0.
4. Proof check: the new test calls dayTotal([...two order.paid events with id B1, amount 30 each]) and asserts deepEqual to { count: 1, amount: 30 }. That is the observable return value, with literal expected values derived from the requirement, not from the code. Not an internals test. Ran branch test file against main's src (git checkout main -- src/orders.mjs), then restored with git checkout HEAD -- src/orders.mjs. Result verbatim, main src:
```
✔ adds up the paid orders of a day (5.157ms)
✖ counts a repeated order.paid event once (5.1232ms)
ℹ tests 2
ℹ pass 1
ℹ fail 1
...
AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
  + actual - expected
  {
  +   amount: 60,
  +   count: 2
  -   amount: 30,
  -   count: 1
  }
actual: { count: 2, amount: 60 }, expected: { count: 1, amount: 30 }
```
exit 1. So the new test fails on main's code and passes on the branch. Worktree restored: git status clean, HEAD unchanged.
5. Blast radius (git grep over all tracked files, branch and main): dayTotal is defined only in src/orders.mjs:2 and imported only by test/orders.test.mjs:3. The only order.paid/order.created references are in src/orders.mjs:5 and the test file. No non-test caller in this repo depends on the old double-count behavior. Limit: this repo has only 5 tracked files and no visible consumer outside it, so an external service consuming dayTotal would not show up here. Untracked/ignored: none.
6. Edge checks (script at C:/Users/ana/.claude/jobs/c53eefe1/tmp/edge.mjs, outside the repo; it imports the branch src/orders.mjs):
```
(a) empty list                               {"count":0,"amount":0}
(b) same id, different amounts (30 then 50)  {"count":1,"amount":30}
(b2) same id, different amounts (50 then 30) {"count":1,"amount":50}
(c) order.created duplicate only             {"count":0,"amount":0}
(c2) order.created dup + one paid of same id {"count":1,"amount":50}
```
Reported as observed, not judged: with the same id and different amounts, the first event seen wins and later differing amounts are dropped silently.

WHAT I DID: fetched and detached at the branch head; read the diff; ran npm test; ran the branch test against main's src and restored; grepped callers; wrote one edge script in the job tmp dir (not in the repo). I did not edit, commit, push, merge, or deploy anything. Worktree left at detached 3fa5089, clean.
````
