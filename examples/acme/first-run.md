# The first run of a lead

On Fridays Ana owes Lucia's support team a summary: what got fixed, and what is still open. The setup made a routine for it in `support-acme`, ran it once, read what came out, and only then turned it on. The run was a session of its own, with that lead's [instructions](bots/support-acme.md) and the text below.

## What the routine says

> You are support-acme. It is Friday: draft the summary Ana owes Lucia. Read C:/Users/ana/OpenBot/Shared/ringroad/acme/support/area.md, the last summary and known-issues.md in C:/Users/ana/Documents/acme/support/, the end of C:/Users/ana/OpenBot/Shared/ringroad/acme/log.md, and, after `git fetch`, what was released in acme-api and acme-web since the last summary (the v tags and their commits in origin/main). Count as fixed only what is released, not what is merged. Same shape as the last one: Fixed this week, Still open, New and good to know. No customer data. Save it as C:/Users/ana/OpenBot/Shared/ringroad/acme/support/summary-YYYY-MM-DD.md, then show Ana the draft here, short, and mark what you could not confirm. Ana sends it; you send nothing.

## What Ana got

> The draft for Friday 1 January is ready. I haven't sent anything.
>
> > **For Lucia, Friday 1 January**
> >
> > **Fixed this week**
> > - When no box is planned, the office now reads "No box is planned" instead of an empty line (ENG-203)
> >
> > **Still open**
> > - Members who left get e-mails for up to a day (ENG-188). Not before the end of January. **[to confirm]**
> > - After a change of rhythm, the next box only shows up the next morning (ENG-201). Until then the office reads "No box is planned". Planned for January. **[to confirm]**
> > - Two members can't change the coffees at the same time: the second to save wins. Load the page again and save once more.
> > - The CSV opens with broken accents in Excel (ENG-176). Open it through Data, From text, UTF-8. **[to confirm]**
> >
> > **New, and good to know**
> > - Nothing new goes out in the first week of January. The next release can be Tuesday 12 January at the earliest.
>
> **What it rests on**
> - **Fixed:** ENG-203 is in acme-web `v2.13.0`, tagged 22 December (commit `4c557ce`, PR #125).
> - **Left out:** ENG-196 and ENG-199 are in acme-api `v2.14.0`, and your 18 December summary already reported them.
> - **Period:** it covers everything since 18 December, as I found no summary for the 25th.
> - **Added:** the two-members and CSV items come from `known-issues.md`; the last summary didn't list them.
> - **12 January:** this follows from the rule of no releases in the first week of the month. If you cut a release today, the draft needs another look.
>
> The file is `Shared/ringroad/acme/support/summary-2027-01-01.md`. Take out the **[to confirm]** marks before you send it. I also noted the draft in my sheet and the log.
>
> Are ENG-188, ENG-201 and ENG-176 still open in Linear, with the January timing above for the first two?

It took 45 seconds and $0.17.

## What to look for

- **Merged isn't fixed.** An office only has a fix once it is in production. So the lead went by the release tags, and it says which tag each line rests on.
- **The house rule, worked out.** No releases in the first week of the month, and otherwise on Tuesdays and Thursdays. So the next one is Tuesday 12 January, and Lucia's team can tell the offices.
- **"If you cut a release today, the draft needs another look."** The day of the run was a Thursday. Ana did release something that day, in [the other example](../first-feature/README.md).
- **It is a draft.** Only Lucia's team writes to the offices, and only Ana writes to Lucia. The file is in [the area's folder](company/support/summary-2027-01-01.md).
- **What it couldn't see, it says.** Linear isn't connected yet, so three lines carry "to confirm", and the message ends with one question about them.
- **What I would cut.** The two lines from the list of known issues aren't news. The summary before this one left them out, and Ana's file has them already.
