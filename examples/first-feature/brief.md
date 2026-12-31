# ENG-214: an account can pause its subscription

Status: done
Playbook: feature (the builder's spec opens with `node "C:/Users/ana/OpenBot/Shared/ringroad/acme/bridge" pstack feature`)
For: acme-api first, the lead of the batch. acme-web starts when acme-api sends `across` that its `openapi.yaml` and branch are there to build on. Both touch `openapi.yaml`, a contract, so acme-api releases first and acme-web follows.
From: ENG-214 in Linear, pasted by Ana on 2026-12-31 (Linear isn't connected to chief-acme yet, so there is no link here)
Merge: Ana
Waiting for it: nobody. support-acme hears when it is `done`, because Lucia's team answers the offices about it.
Deadline: Ana releases today, Thursday 31 December 2026, if it is proven in time. If not, the release is Tuesday 12 January 2027. Friday 1 January starts the freeze, the first week of the month.

## Outcome

An account gives a first and a last day of pause. No box goes out on those days. Afterwards the boxes go on in the old rhythm by themselves. The office's page says that it is paused, and until when.

## Why

Fourteen offices cancelled in July and August 2026 because they closed for the summer and could not pause. Nine of them came back later, as new accounts. A pause keeps the account, and its history, when the office is only away.

## Decided

Settled by Ana on 2026-12-31:

- **Who calls.** A request reaches acme-api only through the gateway. The gateway checks the sign-in and lets a member reach only their own account. So the new route needs no check of its own, and any member can pause their account.
- **Billing.** A box that doesn't go out is not charged. Nothing new for Marta to decide.
- **Planned boxes still go out.** A box that is already planned goes out even inside a pause, because the roaster has seen it. A pause only keeps the boxes that are not planned yet. So there is no cutoff, and no invoice changes. If a planned box falls inside a pause, the page shows both: the box, and the pause.
- **The rhythm is the grid.** Ana confirmed it.

Settled by the design:

- **The pause belongs to the account**, the company that pays, not to a member.
- **Where the planning happens.** The job is `src/nightly.js`, merged as ENG-207 (#215, commit 70f74eb). It runs every night at two and calls `planNextBox` once for each account that has no box from today on. The pause rule goes into `planNextBox` in `src/subscriptions.js`, so `nightly.js` doesn't change. That file is Theo's, and it stays his.
- **The rule.** The next box is the first day on the rhythm (the last box, plus whole multiples of `everyDays`; for the first box, today, plus multiples) that is not inside a pause. A grid day that falls in a pause is skipped, and the boxes return on the same weekday cadence. `planNextBox` never changes a box that already exists.
- **A pause is a list on the subscription**, `pauses: [{ first, last }]`, both days included. A subscription is one document in production's Postgres, so a new field needs no migration. A subscription without the field counts as no pauses.
- **API first, and additive.** New route `POST /accounts/{account}/pauses` with `{ first, last }`. The subscription response gains `pauses` (an empty list when there are none). The old web ignores both, so it keeps working.
- **Validation on the POST:** `first <= last`; `first` not before today; no overlap with a pause the account already has. Otherwise a 4xx with the reason. Nothing else is refused.
- **Web:** "Paused until <last>" while a pause is on; "Paused from <first> until <last>" while one is still to come; a form that takes the two days. When a planned box falls inside a pause, the page also says "Your box on <day> still arrives, it was planned before the pause." `nextBoxLine` keeps working on the boxes it gets: the boxes it reads already skip the pause.

## Proof

What would convince someone who wasn't there:

- `npm test` in acme-api, with new tests: the rhythm skips a grid day in a pause and returns to the grid; a pause that covers the first box; two pauses; a box already planned inside a pause still goes out; no pause, and the existing tests unchanged; the invoice of a paused month counts only the boxes that go out; the POST refuses a past day, an inverted window and an overlap.
- The contract, both ways: the old acme-web client, generated from the old `openapi.yaml`, still runs against the new API. And the new web, against the new API on staging.
- On staging, before and after: the account's boxes for a month with a pause, and the page showing the pause. A screenshot of the page, with a planned box inside a pause, so both lines show.
- Verified by a verifier that wrote none of the code, at the pull request's head. Ana, Theo or Lin reviews each pull request.

## Bounds

- Out: ending a pause early, changing one, deleting one, and any e-mail about it. The POST only creates.
- Out: any change to an invoice that was sent (ADR 0003). A pause starts today or later, and only unplanned boxes move, so no sent invoice changes.
- Out: `src/nightly.js` and any change to the planning job. Out: acme-infra. Nothing in it changes, so its merge applies nothing new.
- Out: a new system (ADR 0001), and a new migration. The data is in the document.
- Out: the open GET routes. The gateway covers them, and nobody has asked for a change to them.
- Out: a limit on a pause's length. Ben decides later.
- Release order: acme-api is merged, Ana releases it with `npm run release`, then acme-web is merged, and Ana releases it. Both only on Tuesday or Thursday, never in the first week of the month.
