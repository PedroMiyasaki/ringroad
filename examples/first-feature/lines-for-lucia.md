# ENG-214: pausing a subscription, lines for Lucia's team

Draft by support-acme, 2026-12-31. Nothing sent. Ana sends it to Lucia.
Live: acme-api 2.16.0 (tag e9d3cb6) and acme-web 2.14.0 (tag ad0758d), released by Ana on 2026-12-31.
Source: ENG-214 ticket, the released code, and the page wording in acme-web v2.14.0.

## What an office can do now

- **Pause the subscription for some days.** Pick a first day and a last day. Both days count as paused. The first day can be today or later.
- **No box goes out on those days.** After the pause, boxes start again on the usual rhythm by themselves. Nothing needs restarting.
- **A box that doesn't go out is not charged.**
- **The page shows the pause.** "Paused until <last day>" while it is on, or "Paused from <first day> until <last day>" if it is still to come.
- **The account keeps its history.** A pause is not a cancellation.

## What an office can't do yet

- **End a pause early, change its dates, or delete it.** The page can only add a pause. Nobody can change one today, support included.
- **Stop a box that is already planned.** A box that was planned before the pause still goes out, even inside it. The page says so: "Your box on <day> still arrives, it was planned before the pause."
- **Pause days that have passed.** The first day can't be before today.
- **Add a pause on days that are already paused.** The page refuses it and shows the reason.
- **Get an e-mail about the pause.** No e-mail is sent about a pause.
- **Change an invoice that was already sent.** A pause changes only invoices that are not sent yet. A sent invoice is never changed; a mistake is put right with a credit note.

## Refusals the page can show

| What the page says (the reason) | What to tell the office |
|---|---|
| The first day is before today | Pick today or a later day. |
| The last day is before the first day | Swap the two days, or pick a later last day. |
| The days are already paused, from <first> to <last> | The days overlap a pause that is already on the page. Pick other days. |
| A pause can't run past 9998-12-31 | [Ana to confirm: open-ended pauses are not set up. Ask the office for a last day.] |

## Lines for the questions that will come

**"Can we pause from Monday to Friday?"**
Yes. Pick Monday as the first day and Friday as the last. Both days are paused, and the boxes start again on the usual rhythm after Friday.

**"A box still arrived during our pause."**
If that box was planned before the pause, it still goes out. The page says so. A pause stops only the boxes that are not planned yet.

**"We need to end the pause early / change the dates."**
That isn't possible in the app yet. Say you have noted it and will come back to them, and don't promise a date. [Ana to decide what Lucia's team can say about the route.]

**"Will we be charged for the paused boxes?"**
No. A box that doesn't go out is not charged.

**"Did we get an e-mail?"**
No e-mail is sent about a pause. The page shows it.

**"Our invoice changed."**
A pause changes only invoices that have not been sent yet. If an invoice is wrong, send us the details. A sent invoice is never changed; a mistake is put right with a credit note.

**"The page says 'Your pauses can't be shown right now.'"**
Ask them to reload the page. If it still says that, pass it to Ana with the office's name and the time. Do not send account details in a message.
