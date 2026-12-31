# ENG-214: an unexpected error answers 500

*Pull request #217 in acme-api: what its builder wrote, and what the review said. [The code](acme-api-217.diff) is beside it.*

## What changes, for an account, a member or a roaster

Why: the catch-all in `src/server.js` answered every thrown error with 404. acme-web reads a 404 on `GET /accounts/{account}/subscription` as "no such subscription", so a real fault showed the pauses page with no pauses and no error. The verifier failed acme-web PR #127 on that. Decided in ENG-214.

- Only "no subscription" (`NoSubscription`, thrown by `subscriptionOf`) and "no such route" answer 404.
- Any other unexpected error is logged on the server and answers 500 with `{ "error": "something went wrong" }`. No error text, stack or file name goes out.
- Unchanged: 422 for a refused pause, 400 for a body that is not JSON, 413 for a body over 64 KB.
- `openapi.yaml`: a `500` on `GET /accounts/{account}/subscription` and `POST /accounts/{account}/pauses`.
- The comment above `LAST_PAUSE_DAY` now says there are no open-ended pauses. Comment only.
- Scope: `src/server.js` (the catch), `src/subscriptions.js`, `openapi.yaml`, new `test/errors.test.js`. No existing test changed.
- Not changed, a separate question: `GET /accounts/{account}/boxes` and `/invoices/{month}` still answer 200 with an empty result for an unknown account.

## How I know that it works

- `npm test`: 36 pass, 0 fail (31 before, plus 5 in `test/errors.test.js`). The two fault tests fail on the old code and pass on the new.
- Proof run against the real server, with synthetic data and a real fault injected on one account: [proof.txt](https://github.com/acme-coffee/acme-api/pull/217#issuecomment-1). It covers 500 on GET and POST with the same body and nothing added, 404 for an unknown account, 422 for an overlap, 400 for a body that is not JSON, and 404 `no such route`.

## If it goes wrong

- The old acme-web reads JSON for any status, so it is safe with this change.
- Blast radius for the production web: it sees a 500 instead of a 404 on a real fault only. Routes it calls with no fault see no change.
- Every route gets the 500 on a real fault, not just the subscription ones. No route's shape changes.
- No data changes and no migration. Reverting the commit restores the old answers.
- Release order: the API goes first, then the web (ADR 0002). The web is not changed here.

🤖 Generated with [Claude Code](https://claude.com/claude-code)


---

**theo** approved it, 06:00

> Ran it with a subscription that throws in the middle: 500, and only the fixed text goes out. An account without a subscription is still a 404, and the refusals are what they were. The tests pass here.
