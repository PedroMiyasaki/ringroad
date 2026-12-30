# A normal week

This week is made up, like Ana and Acme. It shows how the bots are told to work. Nobody has recorded a real week yet. Acme roasts coffee and sells it online. Ana writes the code, Ben roasts and buys, and [the team was built from Ana's voice note](../../examples/acme/README.md).

## Monday

At 8:30 a script reads the log and the tickets. It finds one thing: the fix for the double orders has been `ready` since Wednesday, and nobody merged it. So it wakes `chief-acme`, which writes one line to Ana:

> The fix for the double orders is waiting for you since Wednesday: pull request 12. After the merge, `npm run deploy`.

Ana had been away for New Year, reads the proof in the pull request, merges it, deploys as always, and tells `acme-api` *"it's out"*. The bot looks at production, sees two notices make one order, and logs `done`.

## Tuesday

Ana opens `marketing-acme` to ask about a photo. It answers, and adds that the newsletter goes out tomorrow and that a draft is ready. Ana changes one sentence and says yes.

Nobody told the chief. It is in the log.

## Wednesday

`acme-web` is building a page that shows when each coffee was roasted. The API doesn't send that date. Two repos share that contract, so it isn't `acme-web`'s to change. It asks:

> `up decision`: the product page needs the roast date, which acme-api doesn't send. Add the field there first, or leave it out for now?

The chief decides without Ana: the API first, with the old format still valid, then the shop. One ticket for both, and `acme-api` leads it.

## Thursday

Ana asks `purchasing-acme` what is open. The first thing it says is what costs money:

> Norden Green's price runs out on Saturday. 120 kilos, 1,176 euros, which Ben can decide alone. Here is the question for Ben, ready to send.

Ben uses no bots. Ana forwards it, Ben says yes, and Ana brings the answer back. The bot has the order ready, and Ana sends it.

## Friday

Nothing goes live on a Friday at Acme. The fix that `acme-api` finished in the morning waits until Monday, and the bot says so when it brings it.

The script finds something else: a ticket that `acme-web` started on Tuesday, and then no news. The chief looks. The session was waiting for a permission that only Ana can give. One line to Ana, one click, and it goes on.

## What to take from it

- **Talk to the bot that owns the thing.** The chief is for what crosses areas, and for when you don't know whom to ask.
- **Expect silence.** When something needs you, one line comes, with what to press or run.
- **You set the pace.** Everything that waited this week waited for a decision that was Ana's.

The bots' own version of this page is the [playbook](../../skills/ringroad/references/playbook.md).
