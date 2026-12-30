# 0001: An order that arrives twice is counted once

Status: done
Playbook: bug-fix
For: acme-api
From: Ana, who saw the day's total too high on 29 December
Merge: Ana
Waiting for it: nobody

## Outcome

The total of a day counts each paid order once, even when the payment provider sends the same event again.

## Why

On 29 December the total was 30 above what the bank showed. The provider says it may send an event more than once.

## Proof

`npm test` passes, with a new test that fails on today's code: the same `order.paid` event twice, counted once.

## Bounds

Only `src/orders.mjs` and its test. No new dependency. The repo's remote is a plain git folder, with no GitHub, so the work ends at a pushed branch instead of a pull request.
