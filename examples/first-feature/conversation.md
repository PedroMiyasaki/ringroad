# What Ana wrote, and what Ana read

Every message in Ana's chats while ENG-214 was under way, word for word and in order. What the bots wrote to each other isn't here, because Ana doesn't see it. It is in [the log](log.md).

## 1. With chief-acme, in OpenBot

**Ana**, 04:09

> This one is next. Ben and I planned it on Monday. Linear isn't connected yet, so here is the whole issue:
>
> ENG-214: An account can pause its subscription
>
> Fourteen offices cancelled last July and August because they closed for the summer and couldn't pause. Nine of them came back later, as new accounts.
>
> What we want: an account gives the first and the last day of a pause. No box goes out on those days, and afterwards the boxes go on in the old rhythm by themselves. The page says that it is paused, and until when.
>
> Not now: ending a pause early, changing one, an e-mail about it.
>
> Take it from here to production with the team. What do you need from me first?

**chief-acme**, 04:10

> I've written the design for ENG-214 and I'm waiting on you before anything goes to a repo bot. Five answers decide the design, and the first one blocks shipping.
>
> **What I need from you, most blocking first:**
>
> 1. **Who is allowed to pause?** acme-api has no sign-in and no account check at all. Its GET routes are open too, and `/partner/orders` lists every box with its account. A pause route anyone can call would pause any office. Where is sign-in built, or who owns it? The pause POST doesn't ship until this is answered.
> 2. **Where are boxes planned and stored in production?** Nothing in acme-api calls `planNextBox` except its test, and its store is in memory. acme-infra has a Postgres 17 database, and ADR 0001 says Postgres. I can't see the job that plans boxes, so I can't yet say where the `pauses` table goes.
> 3. **Is a paused box free?** Invoices count boxes that go out, so a skipped box isn't billed today. I've assumed that's right. It's a money choice, so it needs Marta's yes before release.
> 4. **How close to a box can a pause start?** My proposal: a pause can skip a box only until that box has gone to the roasters. I need the roasters' lead time to set the number, from you or from partners-acme.
> 5. **What about a month whose invoice has already gone out?** My proposal: a pause can't reach into it, and the POST refuses it. The alternative is a credit note by hand after Marta says yes.
>
> **The design, so you can check it:**
> - The pause belongs to the account, as a window `{first, last}` on the subscription. Planned boxes aren't edited.
> - The rhythm stays on its grid. A box that falls in a pause is skipped, and the boxes come back on the same weekday cadence. I read "the old rhythm" that way. The other reading restarts the cadence after the pause ends. Say if you meant that.
> - The API ships first and only adds fields and one route, so the old web keeps working. The web then shows "Paused until <last>" and a form for the two days.
>
> **Timing:** Ana cuts releases on Tuesdays and Thursdays, and not in the first week of January. The earliest API release is Tuesday 12 January 2027, and the web follows on Thursday 14 January, if the build and review are done in time.
>
> The ticket is at `engineering/tickets/ENG-214-pause-subscription.md`, status `proposal`. I've logged it, and nobody has been woken. Once you answer, I'll hand it to acme-api, which carries the batch, and acme-web follows.
>
> Separately from ENG-214: the open GET routes, including the one that lists every box, look like a real exposure. I'd raise it as its own issue, not inside this one.

**Ana**, 04:11

> 1. It needs no check. A request only reaches acme-api through the gateway, which has already looked who is signed in, and lets a member reach only their own account. So the open routes aren't open either. Any member can pause.
>
> 2. Good catch. The job only lived on the server. Theo just put it in the repo: acme-api #215, `src/nightly.js`. It runs every night at two. Production keeps the same two collections in Postgres, and a subscription is one document there, so a new field needs no migration.
>
> 3. Yes. No box, no charge. It was always like that, so there is nothing for Marta to decide.
>
> 4 and 5. I asked Ben, and it is simpler: a box that is already planned still goes out, because the roaster has seen it. The pause is for the boxes that aren't planned yet. So there is no number to set, and no invoice changes. If one box still comes during a pause, the page shows both, the box and the pause.
>
> The grid is right. And today is a Thursday, the freeze only starts tomorrow. If it is proven in time, I release it today. If not, the 12th is fine.
>
> Go ahead.

**chief-acme**, 04:12

> ENG-214 is with the team and ready for you to review. acme-api leads, and acme-web starts when acme-api says its contract is ready.
>
> **What changed from the design after your answers**
> - No sign-in check in acme-api. I've written your gateway answer into the company sheet as Ana's decision. I haven't seen the gateway, so that rests on your word.
> - A paid box is never charged for a skipped day. That's in the ticket and the engineering sheet.
> - A box already planned still goes out, even inside a pause. The page then shows the pause and the box. There's no cutoff and no invoice change.
> - The rhythm stays on the grid, and the rule goes into `planNextBox`. `src/nightly.js` is Theo's and doesn't change.
>
> **Handed down**
> - **acme-api** (lead): the pause rule, the new `POST /accounts/{account}/pauses` route, and the `pauses` field in `openapi.yaml`. It sends acme-web an `across` once the contract is on its branch. It stops at a verified pull request for you to review.
> - **acme-web**: the page text, the form, and the planned-box-inside-a-pause line. It waits for that `across` before it builds.
>
> **Timing:** You release today if both pull requests are verified and reviewed in time, API first. If not, it's Tuesday 12 January for the API and Thursday 14 January for the web. Friday 1 January starts the freeze.
>
> **Left open**
> - Nothing for you to decide now. I'll report back when either pull request is ready for your review, or if one of the bots stops.

## 2. With acme-web, in Orca

**acme-web**, 04:13

> ENG-214 is paused at the gate. I've read the ticket, fetched `origin/main` (f460759, Release 2.13.0), and read the feature playbook. I haven't started building, because acme-api's `across` message with its `openapi.yaml` and branch hasn't arrived yet.
>
> Ana should settle one thing before the release: the ticket gives the fallback release as Tuesday 12 January 2027, but chief-acme's message says Thursday 14 January. I've logged it and will build to whichever date Ana confirms.

## 3. With acme-api, in Orca

**acme-api**, 04:14

> ENG-214 is started. The builder is running on `eng-214-pause-subscription` (dispatch `dsp_9e5ee04b`), and nothing is needed from you yet.
>
> I brought the folder up to `origin/main` (70f74eb) with `git pull --ff-only` before writing the spec. The builder's spec is at `engineering/tickets/spec-ENG-214-builder.md`. I renamed it from `ENG-214-builder-spec.md` because two files starting with `ENG-214` made the bridge refuse the log entry.
>
> Two decisions I made in the spec, which you can redirect:
> - The POST refuses a day that isn't `YYYY-MM-DD` as well as the cases in the brief, because the comparisons don't work without it.
> - Refusals return 422, so they stay separate from the 404 for an unknown account.
>
> The builder pushes `openapi.yaml` as its first commit and then sends acme-web the across message itself, once. I'll check that it went out when the builder reports. I'll hold the proof and bring the pull request to you when the verifier has run it.

**acme-api**, 04:20

> The verifier is running on PR #216 at its current head, `b3725a4`. The brief gives the fallback release as Tuesday 12 January, but the chief's message to acme-web says Thursday 14 January. Ana, that date is yours to settle.

**acme-api**, 04:28

> The verifier failed PR #216 on one input: a pause to 9999-12-31 makes the nightly job plan boxes with invalid dates. A fix round is running on the same branch. It refuses pauses that run past 9998-12-31, makes the rule faster, and returns 400 and 413 for bad bodies. Ana, the one question for you is whether an open-ended pause should be allowed at all. Right now it is refused.

**acme-api**, 04:35

> The fix round is at f5e36b2 on PR #216, with 31 tests passing. A second verifier is now running on that head; the first one failed the change on a pause to 9999-12-31. I'll bring the PR to you once it passes.

**acme-api**, 04:42

> PR #216 is ready for your review: https://github.com/acme-coffee/acme-api/pull/216 (head `f5e36b2`, open, not a draft, mergeable). I have not merged it.
>
> **What changes**
> - A pause is a window of days on the account's subscription. Boxes skip the grid days inside it and return to the rhythm after it.
> - `POST /accounts/{account}/pauses` creates a pause. Bad or overlapping windows get a 422 with a reason.
> - The subscription response gains `pauses`, empty when there are none. Nothing else changes.
> - `openapi.yaml` describes the new route and field.
>
> **How I know it works**
> - `npm test`: 31 pass, 0 fail.
> - Rule and nightly results match dates I derived by hand, from the same day-by-day model. The old and new code give identical output when there is no pause.
> - HTTP responses, refusal reasons and the diff against the base all check out. The contract parses and matches the server.
> - The verifier's failing input (a pause to 9999) is now refused with a 422.
>
> **Open, for you**
> - **Merge:** merging deploys staging by itself. Production is your `npm run release`, Tuesday or Thursday, not the first week of the month. Today is Thursday, so it can still go out today if you merge in time.
> - **Open-ended pauses:** a pause to 9999 is refused, and pauses must end by 9998-12-31. Whether an open-ended pause should exist is your call. I took the calendar edge myself.
> - **Size:** the PR adds 381 lines, over the 300-line rule. The tests and the contract make up most of it. Say if you want it split.
> - **Release date:** the ticket says the fallback is Tuesday 12 January. acme-web's brief says Thursday 14 January. Which one is right?
> - **Not checked:** the old acme-web client against the new API, the staging screenshots, and production Postgres. They need staging and acme-web, which come after the merge.
> - **Minor:** one server test reads the real clock, so it could fail across UTC midnight. A nightly run with a stored pause to 9999 would stop the batch, but the API can't store one.
>
> I'm keeping the PR watch on until it is merged or closed.

**acme-api**, 04:44

> Lin approved PR #216 at head `f5e36b2`, the current head, and CI's `test` check passed. Nothing in the code needs another round.
>
> **What it needs next**
> 1. **Your merge.** Squash, per our rule. Merging deploys staging by itself. Production is your `npm run release`, Tuesday or Thursday, and not in the first week of the month. Today is Thursday.
> 2. **Your answer on open-ended pauses.** Lin wrote that you and Ben decided there won't be any, and asked for the `LAST_PAUSE_DAY` comment in `src/subscriptions.js` to say so. The comment still says that open-ended pauses are "not decided yet." I haven't changed it, because a colleague's note isn't your decision. Confirm here and I'll make it a comment-only commit.
> 3. **The size.** The PR adds 381 lines, over the 300-line rule. Lin didn't raise it. Say if you want it split before merge.
>
> I re-set the watch on the PR for 72 hours.

## 4. With acme-web, in Orca

**acme-web**, 04:45

> The web side of ENG-214 is building. A builder (opencode, claude-agent/opus at max) is running in `C:/Users/ana/orca/workspaces/acme-web/eng-214-pause-subscription`, on branch `eng-214-pause-subscription` from origin/main c8ef5f4. The builder works against acme-api's branch at f5e36b2, and its spec is at `C:/Users/ana/.orca/bots/acme-web/specs/ENG-214-web-builder.md`.
>
> Two things the builder has to handle, both written into the spec:
> - `scripts/client.js` only emits GET calls, so `npm run client` would turn `pauses` into a GET. The generator needs to emit a POST with a JSON body.
> - `npm run client` looks for `../acme-api` from the repo root, which doesn't exist in the worktree. The builder regenerates from a temp copy of the branch's `openapi.yaml`.
>
> Nothing merges until acme-api is released, and the web release goes after it on Tuesday or Thursday. The Thursday 14 January vs Tuesday 12 January fallback date is still open for Ana. When the builder reports, I'll check its work with a separate verifier before anything goes to Ana.

## 5. With acme-api, in Orca

**acme-api**, 04:45

> PR #216 is merged as `2123ce9`. Your release commit `cf8a822` (2.15.0, tag `v2.15.0`) is on origin, and the folder is at that commit. I can't see the production deploy from here, and the merge log shows acme-web started its side this morning.
>
> **What to look at once production has it**
> - `GET /accounts/<a real account>/subscription`: the old fields are unchanged, and `pauses: []` is new.
> - `/partner/orders` still answers as before.
> - Tonight's nightly run at 02:00 plans one box for each account that has none to come.
>
> I'd leave the POST to a test account. It creates a real pause.
>
> **Still open**
> - Open-ended pauses are refused. Lin says you and Ben decided there won't be any, and she asked for the `LAST_PAUSE_DAY` comment to say so. I haven't changed it. Confirm and I'll make the comment-only change.
> - The acme-web release waits for this API release, Tuesday or Thursday, outside the first week of the month.
> - The fallback date is still unclear: the ticket says Tuesday 12 January, and the message to acme-web said Thursday 14 January.
>
> Can you confirm the API is out in production? Then I'll look at what I can reach, and log `done` once you or I have seen it.

**Ana**, 04:45

> Lin is right. Ben and I decided it: there won't be open-ended pauses. Say so in that comment with the next change there, it isn't worth a round now. And keep it in one piece, most of it is tests.
>
> Both dates were right, by the way: the API on the 12th, the page on the 14th. But today is better. I merged it and released it: 2.15.0 is in production, at http://localhost:4100. Look at it there. `acc_303` is our own office, so you can try things on that one.

**acme-api**, 04:46

> ENG-214 is live on the API. I looked at it on `acc_303`, and the page in acme-web is still open, so I haven't logged the ticket as done.
>
> **What I checked on localhost:4100**
> - The subscription shows `"pauses": []`, and the old fields are unchanged.
> - `/partner/orders` and the February invoice still answer.
> - I created a pause on `acc_303` for 28 January to 10 February. It returned 200.
> - These were refused as designed: an overlap (422), a last day of 9999-12-31 (422), an inverted window (422), a past start (422), a body that isn't JSON (400) and an unknown account (404).
>
> **Things you should know**
> - **The test pause stays.** The API can't delete a pause, so the 28 January to 10 February pause is on `acc_303` until someone removes it another way. Tell me if you want it gone.
> - **The next box for `acc_303` should move.** Its next box would fall on 2 February, inside that pause. The nightly job should plan it for 2 March. I can't see the nightly run from here, so check `/accounts/acc_303/boxes` after the run on 6 January.
> - **The comment.** I read "with the next change there" as: the `LAST_PAUSE_DAY` comment goes in with the next change to `src/subscriptions.js`, which avoids a review round now. I recorded your decision in `area.md` and in my memory. Say if you meant it to go in right away.
> - **The size.** I've taken "keep it in one piece" as the answer on the PR size. The 300-line rule is noted, not split.
>
> ENG-214 stays open until the page ships in acme-web. Its builder is running, and the page is planned for Thursday, 14 January.

## 6. With acme-web, in Orca

**acme-web**, 04:50

> PR #127 is open at head `aeda432`, and it has not been verified yet. The builder's report is in, and I have started an independent verifier on that exact head. I'm not bringing it to Ana until the verifier reports.
>
> - **What the verifier does:** it runs `npm test` and `npm run build`, runs the page against acme-api at f5e36b2, and tries the edge cases the builder's list left out. Those include pauses that start or end today, the UTC "today" issue, refused POSTs, and the old client against the new API.
> - **Watch:** the PR is on a 72-hour watch until it is merged or closed.
> - **Still open for Ana:** merging waits for acme-api's release, and the web release goes after it on Tuesday or Thursday. The fallback release date is still unsettled: Tuesday 12 January 2027 in the ticket, Thursday 14 January in chief-acme's message.
>
> I'll bring the result to you here once the verifier reports.

**acme-web**, 04:59

> The verifier failed PR #127, so the web side is not ready to merge. A fix round is running with a fresh builder on the same branch. Two things need Ana's attention:
>
> **1. The API already looks released.** acme-api's `origin/main` has PR #216 (ENG-214, the pause API), merged at 07:44 UTC, and the tag `v2.15.0` (commit cf8a822) is on the remote. I was not told about this, and I did not cut it. I can't see whether the production deploy ran, because no workflow runs show for the tag. Ana, can you confirm?
>
> **2. The web fix is in progress.** The verifier found two important problems:
> - An account with no subscription gets a 404, the page crashes on load, and Pause does nothing with no message. Main works for this account.
> - The same crash would hit any account if the web ran against an API from before pauses.
>
> The fix round covers both, plus two smaller items: "today" is UTC, which is wrong between midnight and 1am Berlin time, and two tests are missing. The builder will push to PR #127 and I will re-verify the new head.
>
> **3. Release date, still open.** The ticket gives the fallback as Tuesday 12 January 2027. chief-acme's message said Thursday 14 January. Which one should I plan for? Nothing can merge before the API is released and the web passes verification again.

**acme-web**, 05:03

> The fix round is pushed to PR #127 at head `79e347b`. Nothing is merged, released or deployed. A fresh verifier is running on that head, checking the two failures from round 1 and the new tests. Its result comes back here, and I'll bring the outcome to Ana then.
>
> I'll set aside the UTC "today" question for now. The builder says the page and acme-api both use UTC, so they agree. The verifier will confirm whether that holds and whether the midnight window in Berlin matters to an office.

**acme-web**, 05:16

> PR #127 passed verification at head `79e347b` and is ready for Ana's review: https://github.com/acme-coffee/acme-web/pull/127. It is not merged, and I won't merge it. A merge deploys staging by itself, through `staging.yml`.
>
> **What changes:** the office page shows "Paused until <last>" or "Paused from <first> until <last>" under the next box. It also adds a From/To form, and a line for each planned box inside a pause. The client gets a POST for the pauses route. The change is 26 lines in the latest commit and 213 in the whole PR.
>
> **How I know it works:**
> - `npm test` passes 13 of 13, and `npm run build` passes.
> - The verifier ran the page in Edge against acme-api f5e36b2: pauses starting today, tomorrow, or ended, two pauses in date order, planned boxes on the first and last day, refused pauses, and an account with no subscription. The old client still works against the new API.
> - Round 1's two failures are fixed and checked live. The verifier also broke the code on purpose in three places, and each break fails a test or the live page.
>
> **Open, all low:**
> - Berlin midnight: for about an hour a day, the wording can lag by a day. The page and acme-api both use UTC. No box, charge or invoice changes. A real fix moves both sides to Berlin time, and that is an acme-api change, so it needs its own ticket.
> - The page shows the API's error text as it comes, for example "acc_nosub has no subscription".
> - The 404 guard in the page has no test. The guard works live, so this is only a risk for a future revert.
>
> **Decisions for Ana:**
> 1. **Review.** I posted a review request on the PR without @-mentions. Ana, Theo or Lin needs to review, since I don't have their GitHub logins.
> 2. **acme-api.** The tag `v2.15.0` (commit cf8a822, which has the pause API) is on the remote, and #216 is merged. I did not cut it. Please confirm whether it was deployed to production. The web merge should come after it.
> 3. **Web release.** Today is Thursday 31 December, the last day before the first-week freeze, and the house rule allows a release today. The alternatives are Tuesday 12 or Thursday 14 January. Which do you want? Merging deploys staging first, so you'd want the merge done before you run `npm run release`.

**acme-web**, 05:17

> Lin requested changes on PR #127, and the fix is underway. A fresh builder is working on the same branch at `79e347b`. Nothing is merged or deployed.
>
> **What Lin found:** with the API stopped, the page loads and shows the form. Pressing Pause does a native GET, so nothing is saved and the office sees no message. The cause is that `page.js` awaits its reads before it attaches the form's submit handler. Her point holds: that is the same hole as the no-subscription fix, one step earlier.
>
> **What the builder is asked to do:**
> - Attach the submit handler before any read, so the form works whatever the reads do.
> - Never show "no pauses" when the read failed. Only a 404 for an account with no subscription means none.
> - Show a message in place of the next-box line when `boxes` can't be read, and keep the pause lines and form working.
> - Add a test that fails if the handler is attached after the first read, and a live run with the API stopped.
>
> **What it needs next:** the builder pushes a new head, then a fresh verifier checks it, as before. Lin's approval or a re-review is needed before merge. Merging waits for Ana and for the acme-api release, which is already tagged `v2.15.0`. I've set the PR watch again for 72 hours.

**acme-web**, 05:26

> Fix round 2 is pushed to PR #127 at head `2608a36`, and a fresh verifier is now checking it. Nothing is merged, released or deployed.
>
> Lin's case is fixed in the code. The form attaches its handler before any read. A failed read shows a message rather than "no pauses", and a failed `boxes` read no longer blanks the page. The builder ran the API-stopped case live: the URL stays put, the dates are kept, and a message shows next to the form. The old head `79e347b` reproduced Lin's bug in the same run.
>
> Three things need Ana's attention:
> 1. **Size.** The PR is 398 lines excluding the generated client and the screenshot. The house limit is 300. About 260 of those lines are tests. I can trim the tests in one more round, or Ana can accept the overage. I'd rather trim: it's one round, and I would keep the behavior tests and cut the rest.
> 2. **Lin's approval.** Lin requested changes on `79e347b`, so she needs to re-review `2608a36`. I'll ask her on the PR once the verifier passes.
> 3. **A process I didn't start.** The builder saw `C:\acme\production\acme-api\start.mjs` running on this computer. It's a production path, and I have left it alone. Ana, is that expected?
>
> The release date is still open: Thursday 31 December is today and the last day before the freeze, or Tuesday 12 or Thursday 14 January. Merge waits for Ana and for the release of acme-api, which is already tagged `v2.15.0`.

**acme-web**, 05:41

> Verifier round 3 failed PR #127 at `2608a36`. Lin's request is met, but one real fault still shows as "no pauses", and that fault is in acme-api, not in the web. The web is not ready to merge.
>
> **What's blocking**
> - **acme-api answers 404 for any unexpected error.** `src/server.js:54` does this on every route. The page reads 404 as "no subscription", so a real fault in the subscription route shows "no pauses" with no message. The web can't tell the two apart. The fix is in acme-api: answer 500 for every error except "no subscription", with a test. That changes what ships first, so I've sent the decision to chief-acme with a recommendation to do it. I haven't started it.
> - **Today's release can't go** unless that acme-api fix ships first. Ana decides.
>
> **What's moving in parallel**
> - A fresh builder is fixing the web items that don't depend on acme-api: a double tap on Pause sends two POSTs and shows a misleading "already paused" message, `page.js` has no test, and some tests check the wrong things.
> - The PR is 403 lines, and the house limit is 300. The builder is cutting test duplication first, and I'll report the exact number. I have not decided any exception.
>
> **Decisions for Ana**
> 1. **Release date.** Today is Thursday 31 December, and the freeze starts tomorrow. The alternatives are Tuesday 12 or Thursday 14 January. Today is only possible if the acme-api fix ships first, and the chief has that decision.
> 2. **Line limit.** If the builder can't get under 300, do you accept the overage or want the generator split into a separate PR?
> 3. **A process I didn't start.** `C:\acme\production\acme-api\start.mjs` is running on this computer. Is that expected?
>
> Lin will need to re-review the head once it passes. Nothing is merged or released.

## 7. With chief-acme, in OpenBot

**chief-acme**, 05:42

> The web verifier is right. acme-api answers 404 for every fault, so a real error on the subscription route looks like "no subscription", and the page shows no pauses and no error. I checked this in `src/server.js:54` on main, and in the web's new `page-wiring.js`, which reads a 404 as "no pauses".
>
> **Decided:** acme-api will answer 500 for any unexpected error, and 404 only for "no subscription" and "no such route". I agree with acme-web's recommendation. acme-api is building it now as a pull request with tests. It won't be merged or released until you decide. acme-web holds PR #127 and re-verifies once the API branch is ready.
>
> **Production today:** v2.15.0 is tagged and pushed (04:44), so the pause route and the 404-for-everything behaviour are on the API release path. I can see the tag, not the deploy. The web isn't merged, so no office sees pauses yet.
>
> **One question for you:** do you want the 500 fix released before the web?
> - My recommendation: yes. Release the API fix first, then the web, both today if both pull requests verify in time.
> - If they don't, the API fix goes out on Tuesday 12 January and the web on Thursday 14 January. Until then the page keeps the failure hidden.
>
> The old web reads JSON whatever the status, so the 500 change is safe for it.

**Ana**, 05:42

> Yes. The fix in the API first, then the page, both today if they are proven in time. If not, the 12th and the 14th.

**chief-acme**, 05:42

> Confirmed. The API fix goes first, then the page. Both go out today if they're proven in time, otherwise on the 12th and the 14th.
>
> **Where it stands now**
> - **acme-api:** no pull request yet for the 500 fix. I've told it to open one as ready for review, with the proof, and not to merge it. Merging deploys staging, and you merge and release.
> - **acme-web:** PR #127 is still "changes requested". It's working on round 3 and will verify against the API branch once that's open.
>
> I'll report when the API pull request is open. Nothing is merged or released yet.

## 8. With acme-api, in Orca

**acme-api**, 05:43

> The follow-up builder is running on `eng-214-unexpected-500`, from `main` at `cf8a822`. It returns 500 for real faults and keeps 404 for "no subscription" and "no such route". It also carries the `LAST_PAUSE_DAY` comment change you asked for. I'll send you the pull request when it has been verified, and I won't merge or release it.

**acme-api**, 05:46

> PR #217 is built at `576d068`, but I'm not calling it ready yet. The builder's report says its tests pass, but under our process a verifier that wrote none of it has to run the change at that head first. I've started that verifier. When it reports, I'll send you the proof and the PR link, or the failure if it finds one.

## 9. With acme-web, in Orca

**acme-web**, 05:52

> Fix round 3 is pushed to PR #127 at `46cd5e2`, and a fresh verifier is checking it now. Nothing is merged or released.
>
> The three web items are done: a double tap no longer sends two POSTs, `page.js` now has a test that would catch the old behavior, and the weak tests are rewritten. The verifier's remaining blocker is still open. A real acme-api fault reads as "no subscription" because the API answers 404 for any unexpected error. The chief has the decision on the acme-api fix, and I haven't started it. The PR is 388 lines against a 300-line limit. I have not decided that exception.
>
> Ana needs to decide:
> 1. **Release date.** The web can't ship today unless the acme-api fix ships first. The alternatives are Tuesday 12 or Thursday 14 January.
> 2. **Line limit.** Accept the overage, or split the generator into its own PR?
> 3. **The `_production` process.** `C:\acme\production\acme-api\start.mjs` is still running on this computer. Is that expected?
>
> Lin needs to re-review once the head passes.

## 10. With acme-api, in Orca

**acme-api**, 05:59

> PR #217 is ready for review: https://github.com/acme-coffee/acme-api/pull/217, head `576d068`. I haven't merged or released it. Chief has the message.
>
> **Verification:** a fresh verifier passed it. `npm test` gives 36 of 36. Real faults answer 500 with exactly `{"error":"something went wrong"}`, and nothing leaks. "No subscription" stays 404, and the 422, 400 and 413 answers are unchanged. Compared with `cf8a822` over 29 requests, the only differences are the two fault cases. The page reader in acme-web's pause branch shows an error instead of "no pauses" on a fault.
>
> **Existing problem, not fixed here:** if a record can't be turned into JSON, the server crashes. `answer()` writes the headers before stringifying the body. Production data from Postgres makes this unlikely. The fix is to build the body before writing the headers. Say if you want that folded into #217.
>
> **Incident:** my verifier stopped a node process on port 4000 without checking whose it was. It was `node seed.mjs C:\Temp\eng214-r3\api-f5e36b2`, probably acme-web's round-3 run. My spec told the verifier to use port 4000 and didn't check that it was free. That was my mistake. Whoever ran that job may need to restart it. Something else is on port 4000 now (`seed-api.mjs` from `eng214-v4`), and I've left it alone.

## 11. With chief-acme, in OpenBot

**chief-acme**, 05:59

> PR #217 is ready for your review at 576d068. It isn't merged or released.
>
> - **What it does:** a real fault now answers 500 with a fixed body. "No subscription" and "no such route" still answer 404. The 422, 400 and 413 answers are unchanged.
> - **Verification:** a fresh verifier passed it, 36 of 36 tests.
> - **Merge:** merging to main deploys staging by itself. Then you release it with `npm run release`, before the page.
> - **Page:** acme-web's PR #127 is still "changes requested". It has to be verified against #217 before it can go out.
>
> **Incident:** acme-api's verifier stopped a node process on port 4000 without checking whose it was. It was acme-web's round-3 test server (`seed.mjs`). I've told acme-web to restart it on a port it has checked is free. I've told acme-api that its specs must check a port is free before starting a server, and must never stop a process they didn't start. Nothing else was affected, as far as I know.
>
> Today's deadline stands: the API and the page both go out today if they're proven in time, otherwise the 12th and the 14th.

## 12. With acme-web, in Orca

**acme-web**, 06:01

> PR #127 passes the web verification at head `46cd5e2`. It is not merged, and it can't merge until the acme-api fix and your decisions below are settled.
>
> **What it does:** under the next box, the office sees "Paused until <last>" or "Paused from <first> until <last>", plus a line for any planned box inside a pause. A form takes From and To dates. A double tap sends one request. When a read fails, the page says so, never "no pauses".
>
> **How I know:** the verifier ran 70 of 70 live checks in Edge. That covered a double tap, the API stopped, bad HTML answers, an account with a pause, one with no subscription, and the refusals. `npm test` passes 16 of 16, the build passes, and each of 14 deliberate breaks is caught by a test or the live page. Lin's requested changes are in. I've asked her to re-review on the PR.
>
> **Open:**
> 1. **acme-api answers 404 for any unexpected error.** A real fault in the subscription route therefore shows "no pauses" with no message. The web can't fix this on its own. I sent the chief a decision on making acme-api answer 500 for faults, with a recommendation to do it, and there's no answer yet. This should ship before the web.
> 2. **Size.** The PR is 388 lines, and the house limit is 300. Tests are most of it. Do you accept the overage, or split the generator into its own PR?
> 3. **Low, not blocking:** two tests are missing. One covers a box that already went out, the other a pause that starts today. The live behavior is correct, so these can wait.
> 4. **Nit:** raw API text, such as "acc_nosub has no subscription", still reaches offices.
>
> **Your decisions:**
> - **Release date.** Thursday 31 December is today and the last day before the freeze. It only works if the acme-api fix ships first. The fallback is Tuesday 12 or Thursday 14 January.
> - **Size.** Accept the overage, or split the generator out.
> - **Merge.** Merging deploys staging by itself, so I'll ask again before any merge.
>
> Also, `C:\acme\production\acme-api\start.mjs` is still running on this computer, now under a different process ID. Is that expected?

## 13. With acme-api, in Orca

**acme-api**, 06:07

> PR #217 was already open and ready for review, and Ana has merged it and released it as 2.16.0. I haven't changed the PR's state, and I haven't merged or released anything. The chief has the link.
>
> - **PR:** https://github.com/acme-coffee/acme-api/pull/217, merged as `528e682`. Release `e9d3cb6` (2.16.0) is on `main`, and my folder is at that commit.
> - **Before and after:** I ran a real fault on GET subscription against the old tree (`cf8a822`) and the merged tree (`528e682`). Before, the fault answered 404 with the internal message. After, it answers 500 with `{"error":"something went wrong"}`. A subscription that doesn't exist still answers 404. I posted this as a comment on the PR.
> - **Production at localhost:4100:** `acc_303` still returns its pause, the no-subscription answer is still 404, and `/accounts/acc_303/pauses` answers 404 "no such route", as it should. I didn't check the 500 on production, since that needs a fault injected there.
>
> Ana still needs to check that the acme-web page shows the error on a real fault. The web side's release is still open, planned for 14 January.

**acme-api**, 06:07

> I've put the port rule into my memory, so every spec I write for a builder or verifier that starts a server will carry it. There's no open spec to add it to now.
>
> One correction for the chief: #217 is merged, not open. Ana merged it as `528e682` and released 2.16.0. I've told the chief this in a message.

**Ana**, 06:07

> Theo approved it. I merged it and released it: 2.16.0 is in production, at the same address. Look at it there.
>
> The crash that your verifier found was there before, so it is an issue of its own. I put it in Linear. Leave it out of this one.

**acme-api**, 06:07

> 2.16.0 is in production at localhost:4100, and I've looked at it there. The API routes answer as they should:
>
> - `acc_303` returns its subscription with the pause from 28 January to 10 February.
> - `acc_9` answers 404, "has no subscription".
> - Boxes and the January invoice answer 200.
> - A past start answers 422, and a body that isn't JSON answers 400.
> - `/partner/orders` answers 200.
>
> My folder is at `e9d3cb6` (2.16.0). I haven't injected a fault on production, so I haven't seen the 500 there. The before-and-after on the PR covers it.
>
> ENG-214 isn't done yet. The acme-web page still has to ship, planned for 14 January. I've logged the API part as seen. I've left the crash out of this, as you asked.

## 14. With chief-acme, in OpenBot

**chief-acme**, 06:07

> The API fix is live. acme-api's #217 is merged as 528e682, and version 2.16.0 is tagged on e9d3cb6. I checked both on the remote.
>
> The page is next. Web PR #127 is at 46cd5e2, approved and clean. I've told acme-web to verify against the released API and send a new round if anything fails. Once that passes, you merge and release the page, after the API. Today if it's proven in time, otherwise Thursday the 14th.

## 15. With acme-web, in Orca

**acme-web**, 06:08

> Lin approved PR #127 at `46cd5e2`. The only gate left on the web is my own round-5 check against acme-api 2.16.0, which is running now. I haven't merged anything.
>
> **Where things stand**
> - **acme-api is already live.** Ana merged #217 at 09:00 UTC (commit `528e682`) and tagged it `v2.16.0`. The fix answers 500 for unexpected errors, and 404 only for "no subscription" and "no such route", which is what the page needed.
> - **The web waits for Ana.** Once round 5 passes, Ana merges PR #127. Merging deploys staging by itself. Then she runs the production release. The plan is to ship today if it's proven in time; otherwise the API was due Tuesday 12 January and the page Thursday 14 January. The API is already out, so the page is what remains.
> - **Incident check.** The round-3 report was written before its API on port 4000 was stopped, and its FAIL verdict stands. I can't confirm the stopped process was mine. Nothing of mine is on port 4000 now, and round 5 runs its own API on a port I check is free.
>
> **Open, not blocking**
> - **Size.** The PR is 388 lines against the 300-line house rule. Ana decides whether that's accepted or the generator is split out.
> - **Two missing tests.** One covers a box that already went out, the other a pause that starts today. The live behavior is correct.
> - **Raw API text.** Offices still see messages such as "acc_nosub has no subscription".
>
> I'll bring Ana the round-5 result when it's back.

**acme-web**, 06:15

> Round 5 failed the web at `46cd5e2` on two low items, and a fix round is running now. Nothing is merged or released.
>
> - **Wrong text on a server error.** A pause that fails on the server shows the API's own words. It should show "Something went wrong. Try again.", with the dates kept.
> - **Next box stuck until reload.** After an API outage, the next-box line stays on "can't be shown" until the page reloads. It should refresh after a successful pause.
>
> Everything else passed against acme-api 2.16.0, including the store fault on a GET, which now shows "Your pauses can't be shown right now." and never "no pauses". The raw refusal text for an account without a subscription is still open as a nit.
>
> Two follow-ups for Ana:
> - **Lin's approval** was for `46cd5e2`. The fix changes the head, so she will need to re-approve, and the head goes through a fresh verification first.
> - **Release timing.** If the fix and the re-check pass today, the page can still go out today. Otherwise it's Thursday 14 January. Merging deploys staging by itself, so I'll ask before any merge.
>
> The PR is still over the 300-line house limit, at 388 lines. That is Ana's call, and it hasn't changed.

**acme-web**, 06:21

> Round 4 is pushed to PR #127 at `f814bd0`. Both user-hit items are fixed and checked live: a failed pause now shows "Something went wrong. Try again." with the dates kept, and the next-box line refreshes after a saved pause without a reload. A fresh verifier is checking that head against acme-api 2.16.0 now. Nothing is merged or released.
>
> Lin approved `46cd5e2`, not this head, so she will need to look again once the verifier passes.
>
> Two things Ana needs to decide:
> - **Size.** The PR is now 457 lines, excluding the generated client and the screenshot. The house limit is 300. Each round has added to it. I recommend a decision now rather than another round. Either accept the overage, or move the generator change and its test into a separate PR.
> - **Timing.** If this round passes, the page can go out today. Otherwise it's Thursday 14 January. Merging deploys staging by itself, so I'll ask before any merge.

**acme-web**, 06:29

> Verifier round 6 passed PR #127 at `f814bd0` against acme-api 2.16.0, with 76 live checks and all 19 tests. Nothing is merged or released.
>
> It also found three low items. I chose to fix them before Lin re-reviews, rather than ship as they are:
> - If the boxes read after a saved pause never answers, Pause stays off until a reload.
> - Two line-rule mutants in `pauses.js` pass every test. The live page would break under either, so the test gap is real.
> - The PR body still describes an old error message.
>
> A small builder is making those three fixes now. Then the new head gets a focused re-check, and Lin re-reviews it.
>
> Two things for Ana:
> - **Size.** The PR is 461 lines, excluding the generated client and the screenshot. The house limit is 300. Tests are most of it. Accept the overage, or split the generator into its own PR?
> - **Timing.** If the re-check passes today, the page can release today. Otherwise it's Thursday 14 January. Merging deploys staging by itself, so I'll ask before any merge.

**acme-web**, 06:34

> Fix round 5 is pushed to PR #127 at `e5962e7`, and a focused verifier is checking it against acme-api 2.16.0 now. Nothing is merged or released.
>
> This round fixed the three low items from round 6:
> - **Pause:** it is re-enabled once the save shows, instead of waiting on the boxes read. A held read no longer locks the form. The builder checked this live with the API holding the read for 20 seconds.
> - **Tests:** two `pauses.js` breaks that passed every test now each fail one.
> - **PR body:** a stale line is removed, and the test count and size are updated.
>
> Lin approved `46cd5e2` and has not seen this head, so she needs to re-review once the check passes.
>
> The size is 482 lines, excluding the generated client and the screenshot. The house limit is 300. This is the one decision I still need from Ana. Accept the overage, or split the generator into its own PR? If the check passes, the page can go out today. Otherwise it's Thursday 14 January. Merging deploys staging by itself, so I'll ask before any merge.

**acme-web**, 06:44

> PR #127 passes the web verification at `e5962e7`, against acme-api 2.16.0. Lin needs to re-review that head, since her approval was for `46cd5e2`. I've asked her on the PR. Nothing is merged or released.
>
> **What the check covered:** all 22 web tests and all 36 API tests pass, and the build passes. The live page behaves correctly for the cases that matter: Pause comes back on as soon as a pause shows, a server failure shows the agreed text, a store fault on a read shows "can't be shown" and never "no pauses", and double taps send one request. Both `pauses.js` breaks are now caught.
>
> **Open, not blocking:**
> - A save that never gets any answer keeps Pause off until a reload, because the page has no timeout.
> - The raw refusal text for an account with no subscription was left as it was. It's a nit.
> - The Berlin midnight window stays on UTC, which is a known follow-up.
>
> **I made one mistake.** Fixing two wrong statements in the PR body, I briefly wrapped the whole body in JSON, so I restored it from the raw text. It now starts with "## Why", has its six headings in order, and carries both corrections. The corrections are that the generated client gains one export, and that the round-5 numbers are for the `f814bd0`..`e5962e7` range.
>
> **Ana needs to decide:**
> 1. **Size.** The PR is 482 lines, excluding the generated client and the screenshot. The house limit is 300. Accept the overage, or split the generator into its own PR?
> 2. **Timing.** acme-api 2.16.0 is already live, so the page can go today, Thursday 31 December. Otherwise it's Thursday 14 January. Merging deploys staging by itself, so I'll ask before any merge.
> 3. **A process on port 4100.** The verifier found `node C:\acme\production\acme-api\start.mjs` holding 127.0.0.1:4100, which clashed with its control port. The process is not mine, and I left it alone.

**acme-web**, 06:45

> PR #127 is ready for Ana to merge at head `e5962e7`, not `46cd5e2` as the chief's message said. The head `e5962e7` passed the page check against the released acme-api 2.16.0, built from the `v2.16.0` tag at `e9d3cb6`. Nothing is merged or released.
>
> **Needs Ana:**
> 1. **Size.** The PR is 482 lines, excluding the generated client and the screenshot. The house limit is 300. Accept the overage, or split the generator into its own PR?
> 2. **Lin's re-review.** Her approval is for `46cd5e2`, and I've asked her on the PR to look at `e5962e7`. Merge after her re-review, or without it?
> 3. **Release.** The API is already live. Merging deploys staging by itself, so I'll ask again before the merge. Ana then releases the page with `npm run release`. Today is Thursday 31 December, or it's Thursday 14 January.
>
> **Open, not blocking:** a save that never gets an answer keeps Pause off until a reload. The raw refusal text for an account without a subscription is a nit. The Berlin midnight window stays on UTC.

**acme-web**, 06:45

> PR #127 is merged and the page is released as `2.14.0`. Ana did both; I did not merge or release. The merged tree is the same code I verified at `e5962e7`.
>
> - **Merged:** commit `0c38ac1`, at 09:44 UTC, the same second Lin approved it.
> - **Released:** `ad0758d`, tag `v2.14.0`. The only change in the release commit is the version bump in `package.json`.
> - **Local folder:** clean and at `origin/main`.
> - **Deploys:** I can't see staging or production runs from here, so I haven't seen the page live.
>
> **What Ana should look at:** on one office's page in production, check that the next-box line shows, that a pause shows "Paused until" or "Paused from", and that a refused pause shows its message next to the form. Tell me when it's out and what you see, and I'll log the ticket done. The API side, acme-api 2.16.0, is already out, so ENG-214 is done once you've looked.
>
> **Open, not blocking:**
> - Lin says the generated `pauses` export is no longer called by the page. Remove it in the next change, or use it.
> - A save that never gets an answer keeps Pause off until a reload, because there is no timeout.
> - The raw refusal text for an account without a subscription is a nit.
> - The Berlin midnight window stays on UTC.
> - The PR was 482 lines against the 300-line house limit. Ana didn't give a decision on that, so it stands as merged.

**Ana**, 06:45

> Lin read it again and approved it. I merged it and released it: 2.14.0 is in production, and an office's page is at http://localhost:4200/ and then the account. Look at it there, on `acc_303`. That one is our own office, and it still has the pause that acme-api left on it.
>
> The size is fine. What Lin writes about `pauses` in the client goes in with the next change there. And the process that you saw is production, on this computer it is meant to run.

**acme-web**, 06:46

> I looked at `acc_303` on production, at `http://localhost:4200/acc_303`. It's correct: the page shows "Your next box arrives on 2027-01-05" and "Paused from 2027-01-28 until 2027-02-10", with the form and no errors. The live API data matches, and the page is the merged code. I checked it in a browser without clicking anything, and the screenshot is in `specs/prod-look/acc_303.png`.
>
> One thing to own: while I was checking, I sent one pause request to `acc_303` with dates in the past, to see the refusal text. The API refused it with a 422 and nothing was written, but I should have read the page instead. I won't do that again.
>
> Your three decisions are now in `area.md`, dated, and the older line that said the page was planned for 14 January is superseded there:
> - The 482-line size of PR #127 is accepted.
> - Lin's note about the generated `pauses` export goes in with the next change to acme-web.
> - `node C:\acme\production\acme-api\start.mjs` is production and stays running.
>
> I logged the web part as seen. I'm leaving ENG-214 `done` until the acme-api part is logged done too.

**Ana**, 06:47

> Good. But then nobody closes it: acme-api waits for your part, and you wait for theirs. Each of you logs done for its own part, and the last one closes the ticket. So log yours, and tell acme-api.

**acme-web**, 06:47

> I've logged `done` for the acme-web part of ENG-214. I also sent acme-api the news by `across`, and the message says that it logs its part done and the ticket closes. acme-api hasn't replied yet.
>
> The line about the acme-web commands in the area sheet, and in my own notes, said nobody had run them yet. That's wrong now, so I've corrected both. The verifiers ran `npm test`, `npm run build` and `npm run dev` for acme-web.

## 16. With acme-api, in Orca

**acme-api**, 06:47

> ENG-214 is logged as done for acme-api. The entry names each PR, its merge commit and its release. The acme-web part was confirmed earlier at `localhost:4200/acc_303`, and I got a 200 from the page just now.
>
> I also checked `engineering/area.md` against acme-api. It's already accurate: the commands section says what was run at v2.16.0 and that `npm run dev` hasn't been run from this computer. The going-live rows match what happened, so I didn't change it.

## 17. With support-acme, in OpenBot

**Ana**, 06:47

> Offices can pause their subscription since today, ENG-214. Lucia's team will get the first questions about it, so I want to send them a few lines: what an office can do now, what it can't, and what to answer when somebody asks. Can you prepare them?

**support-acme**, 06:48

> The lines are drafted in `support/ENG-214-pause-lines.md`. Nothing has been sent to Lucia's team.
>
> **What an office can do now:** pick a first and a last day for a pause (both days included, starting today or later). No box goes out on those days, and boxes restart on the usual rhythm by themselves. A box that doesn't go out is not charged. The page shows "Paused until…" or "Paused from… until…".
>
> **What it can't do:** end a pause early, change its dates or delete it. Planned boxes still go out inside a pause, and the page says so. No e-mail is sent about a pause. Sent invoices are never changed.
>
> The draft also has a short table of the refusal reasons the page can show, and ready answers for the likely questions.
>
> The release is out: the log and the git tags confirm acme-api 2.16.0 and acme-web 2.14.0. I have not looked at production myself. The bots' checks were on the local addresses.
>
> **One question for you:** should Lucia's team be able to end or change a pause? Right now nobody can, support included. If you want that, I'll draft a request to chief-acme for your approval.
>
> Two more things for you to decide:
> - **Open-ended pauses.** The API caps the last day at 9998-12-31, so a pause that never ends is not possible. Lin asked that the code say so, and it is waiting on you. The draft has a placeholder for this in the refusals table.
> - **Known issues.** I'd add two rows: "a box planned before a pause still arrives" and "a pause can't be ended or changed yet". I haven't written them. Tell me if you want them added.
>
> Also: the Friday summary draft for 1 January was written before ENG-214 finished, so it doesn't mention it yet. I can add it under "Fixed this week" if you want.
