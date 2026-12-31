# ENG-214: an account can pause its subscription

*Pull request #216 in acme-api: what its builder wrote, and what the review said. [The code](acme-api-216.diff) is beside it.*

## Why
Offices closed for the summer and could not pause, so 14 cancelled in July and August 2026. A pause keeps the account and its history. Brief: ENG-214.

## What changed
- `planNextBox` skips a grid day that is inside a pause, and goes on along the rhythm. A pause is passed in one step, to the first grid day after its last day. Boxes already planned are not changed.
- `addPause` and `POST /accounts/{account}/pauses` refuse a `last` after 9998-12-31 with 422, "a pause can't run past 9998-12-31". So a pause to 9999 is refused.
- `planNextBox` throws "no box can be planned after 9999-12-31" if the planned day would pass it. The API cannot reach this.
- `POST /accounts/{account}/pauses` with `{ first, last }`: 200 with `{ pauses }`. An empty or non-JSON body is 400, "the body must be JSON". A body over 64 KB (`MAX_BODY_BYTES`) is 413, "the body is too large". An unknown account stays 404.
- `GET /accounts/{account}/subscription` gains `pauses`, an empty list when there are none.
- `openapi.yaml` lists the responses of the POST route: 200, 400, 404, 413, 422.

## Scope
Out, as the brief says: ending, editing or deleting a pause, e-mail, a length limit, the web. Unchanged: `src/nightly.js`, `test/nightly.test.js`, `src/invoices.js`, `package.json`, `scripts/`, the ADRs. No ADR, no migration, no new dependency.

## Tradeoffs
- Year 9999: a pause to 9999-12-31 is refused, because its planned dates would be `+010000-01`, which is not a day. Open-ended pauses are a question for Ana. This PR does not decide them.
- A day that is not YYYY-MM-DD, or does not exist (2027-02-30), is refused with 422. Without that check the comparisons mean nothing.
- The body is read before the account is looked up, so a bad body on an unknown account is 400.

## Blast Radius
Additive. The old web ignores `pauses` and the route. Planning changes only for an account with a pause. `src/nightly.js` is not changed: if a planned day would pass 9999-12-31, it throws instead of writing a bad date. Invoices are not changed: a paused month has fewer planned boxes, and only unplanned boxes move (ADR 0003). To roll back, revert the branch: the stored `pauses` field is ignored by the old code.

## Verification
- `npm test`: 31 pass, 0 fail. The 3 original tests are unchanged. One assertion in an earlier test of this PR changed: the non-JSON case in `test/server.test.js` is now 400, not 404, because the body rule asks for it.
- On the previous head `b3725a4`'s source, 6 of the new tests fail, each for what it checks: the 9999 refusal, the guard, the body 400 and 413. The rule tests pass there too, because the values were right, only slow: the verifier's input took 2.3 s to plan.
- Run output: the PR comment titled "Proof for the round 1 fixes, at head f5e36b2". It shows the verifier's input refused with 422 over HTTP, `last` 9998-12-31 accepted with 200, and the nightly run over 2027-01-12 to 2027-01-20 planning one box, on 9999-01-04. An independent day-by-day count gives the same day.

🤖 Generated with [Claude Code](https://claude.com/claude-code)


---

**lin** approved it, 04:44

> Read all of it, and the tests pass here. I also ran today's web against this branch, with a pause set. The page still loads and shows the next box, so the old web keeps working.
>
> One thing, not worth a round: the comment above `LAST_PAUSE_DAY` says that open-ended pauses aren't decided yet. Ana and Ben have decided: there won't be any. Say that, with the next change there.
