# ENG-214: the page shows a pause

*Pull request #127 in acme-web: what its builder wrote, and what the review said. [The code](acme-web-127.diff) is beside it.*

## Why

An office pauses its subscription from its page, and the page says until when. Verifier round 5 (head `46cd5e2`) found two user-hit problems: a Pause that fails on the server showed the API's own text, and the next-box line stayed "can't be shown" after the API came back, until a reload.

## What changed

- `src/page-wiring.js`: `postOfResponse` gives the API's reason only for a 422 refusal. Any other failure (a 500, a 400 or 413, a 404 for no subscription, a body that is not JSON) shows "Something went wrong. Try again." next to the form and keeps the days.
- `src/page-wiring.js`: after a saved pause, the boxes are read once more and `#next-box` is set from that read. No polling, no timer. Pause is on again before that read answers.
- `src/page.js`: Pause goes through `fetch` and `postOfResponse`, as the read does, because the generated client drops the status. The generated `pauses` export is no longer called by the page; the generator still writes it.
- Tests: a 500, 422, 404 and 400 POST through the real page; `postOfResponse` cases; a refresh that fails without the new line; Pause on again while the boxes read is held; the pause lines for a pause starting today and for a past box inside a pause.

## Scope

Web only. Not changed: `openapi.yaml`, acme-api, the existing generated exports (`src/client.js` gains only the `pauses` POST export), `nightly.js`, `pauseLines`, `nextBoxLine`, the Berlin clock. Nothing changes or deletes a pause.

## Tradeoffs

- A 404 on POST (no subscription) shows the agreed words, not the API's text. The office can't fix it by changing the dates.
- The next-box line is refreshed on a successful pause, and a page reload does it too. A box that appears while the page is open shows on the next load.

## Blast Radius

The office's page only. The old web keeps working against the new API. Release order is unchanged: acme-api 2.16.0 first (it answers 500 for a store fault, so a fault shows "can't be shown", not "no pauses"), then this, cut by Ana.

## Verification

- `npm test`: 22 pass, 0 fail (19 at `f814bd0`). `npm run build` passes.
- Mutants, scratch copy: a 500 shows the API's text, 2 fail; no refresh after a pause, 1 fail. The earlier mutants (failed boxes read blank, no double-submit guard, non-2xx read as none) still fail, 2, 1 and 2.
- Round 5 mutants, scratch copy: Pause re-enabled after the boxes read, 1 fail; `pauses.js:9` with `<`, 1 fail; `pauses.js:12` without `box.on >= today`, 1 fail.
- Live in Edge against acme-api 2.16.0: a pause posted while the boxes read is held 20 s; Pause enabled 50 ms after the click, the read answers 20 s later. Details in the PR comment.
- Size: 482 lines (478 added, 4 removed) against `origin/main` `c8ef5f4`, excluding `src/client.js` and the screenshot. That is over the 300 house rule. Round 5 (`f814bd0`..`e5962e7`) adds 27 lines (24 added, 3 removed).
- Screenshot: `docs/eng-214-pause.png`, unchanged.

🤖 Generated with [Claude Code](https://claude.com/claude-code)


---

**lin** asked for a change, 05:17

> I set a pause for August here, and it reads well. The next box stays, and the line says from when until when.
>
> Then I opened the page while the API was stopped, as it is for a moment during a release. The line about the next box is empty, and the form is there. I put in two days and pressed Pause. The page loaded again with the two days in its address, and that was all. No pause, and not a word about it. An office would think that it is paused.
>
> The last commit closes this for an account without a subscription. It is the same hole one step earlier, when `boxes` can't be read at all. Whatever happens to the two reads, the form should work, or not be there.

**lin** approved it, 06:07

> Tried it again with the API that is in production now, 2.16.0. With the API stopped, the page says what it can't show, and Pause says that something went wrong and keeps the days. An account that fails on the server says so too. The pause in August still works, and so does everything else that I tried. The tests pass here.

**lin** approved it, 06:44

> Read what changed since I approved it, and tried it again: the API that stops and comes back while the page is open, an account that fails on the server, and the pause in August. All of it does what it says, and the tests pass here.
>
> One thing, not worth a round: the page sends the pause by itself now, so nobody calls `pauses` in the generated client any more. Use it or take it out, with the next change there.
