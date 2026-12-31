# A normal week

This week is made up, like Ana and Acme. It shows how the bots are told to work, and nobody has recorded a real week yet. The feature in it was built once for real, in the lab: [the first feature](../../examples/first-feature/README.md).

Acme sends coffee to offices, by subscription. Ana is the head of engineering. Ben, the product manager, decides what gets built. Theo and Lin write code and review it. Ana also looks after the roasters, and the hard part of support, which Lucia runs. [The team was built from Ana's voice note](../../examples/acme/README.md).

## Monday: plan and design

Ana and Ben plan, as on every second Monday. Offices that close for the summer cancel, and some never come back, so Ben wants them to be able to pause. It becomes ENG-214 in Linear. Ana tells `chief-acme` to take it.

The chief looks at what the change touches, with pstack. It comes back with one question, because that one is about the product:

> ENG-214 touches acme-api and acme-web. One thing is Ben's to decide: when a box is already planned and the pause starts, does it still go out? The roaster may have seen it. I'd say yes.

Ana asks Ben, and brings back the yes. The chief writes two briefs: first the API, in a way that the web of today still works with it, then the web.

## Tuesday: build, test, review, release

`acme-api` had a builder on it since Monday. A verifier that wrote none of the code ran the result, and found a pause that ended one day early. The builder corrected it, and the verifier ran it again. Before eleven, Ana has one message:

> ENG-214, the API side, is ready: a pull request of 140 lines. Paused from 2 to 23 August, the next box moved from the 9th to the 23rd, and the August invoice had one box less. Today's web still signs in and shows the subscription.

Lin reviews it, as Lin would review Theo's. Ana merges, staging gets it by itself, and Ana cuts the release in the afternoon, because Tuesday is a release day. `acme-api` looks at it in production and logs `done`.

## Wednesday: an area by itself

Ana asks `partners-acme` where the new roasters are. It has the answer, and something to send:

> Juniper's test order came back without the grind size. Here is a message for them, with the field marked in their own file. Kestrel has the keys and sends a first CSV next week.

Ana changes one sentence and sends it. Nobody told the chief. It is in the log.

## Thursday: a question goes up

`acme-web` is building its side. The page could show who paused the subscription, but the API doesn't send that, and two repos share that contract. So it isn't `acme-web`'s to change. It asks:

> `up decision`: the page could show which member paused, and acme-api doesn't send it. Add the field first, or leave it out?

The chief decides without Ana: the issue doesn't ask for it, so it stays out. In the afternoon Ana releases the web, two days after the API. That is Acme's rule since the outage last March, and every bot there knows it.

## Friday: maintain

`support-acme` has the weekly summary for Lucia ready: offices can pause now, with the words to tell them, and what is still open. Ana reads it and sends it.

At 8:30 a script had read the log and the tickets, and found one thing: a pull request in `acme-infra` that has been `ready` since Tuesday. So it woke the chief, which wrote one line to Ana. A merge there changes production, so nobody else touches it.

## What to take from it

- **You are where you were before:** in the planning, at the review, at the merge, at the release. What changed is who does the rest, and who carries things from one stage to the next.
- **Every stage left something behind.** An issue, two briefs, two pull requests with their proof, two releases, a summary for support. Next month, anybody can read how it went.
- **Expect silence.** When something needs you, one line comes, with what to decide, press or run.
- **Talk to the bot that owns the thing.** The chief is for what crosses areas, and for when you don't know whom to ask.

The bots' own version of this page is the [playbook](../../skills/ringroad/references/playbook.md).
