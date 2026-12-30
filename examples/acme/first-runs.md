# The first run of two leads

Ana said what always gets forgotten, and what has cost real money. The setup made one routine for each, ran both once, and only then turned them on. They run on Mondays at 9. Each run was a session of its own, with that lead's [instructions](bots/purchasing-acme.md) and the text below.

## purchasing-acme: prices that run out

What the routine says:

> You are purchasing-acme. Read the quotes in `C:/Users/ana/Documents/acme/purchasing/green-coffee.csv`, your sheet `C:/Users/ana/OpenBot/Shared/ringroad/acme/purchasing/area.md`, and `purchasing/told.md` in that same company folder (make it if it isn't there). An importer holds a price 30 days from `quoted_on`.
>
> - A line still `quoted` whose price runs out within the next 11 days, or has run out since your last run, and that `told.md` doesn't show for today: tell Ana in a few lines: importer, origin, kg, total in euros, the last day, and whether Ben can decide it alone (up to 2,000 euros). Note it in `told.md`. Don't change the spreadsheet.
> - If the file can't be read, say that in one line.
> - Otherwise write nothing and end with `openbot.routine_no_update`.

It read the spreadsheet and [its sheet](company/purchasing/area.md), noted in [told.md](company/purchasing/told.md) what it was about to say, and wrote this to Ana:

> **Norden Green's price for the Ethiopian runs out on Saturday 9 January**, so aim for an answer by Friday the 8th.
>
> | Importer | Origin | kg | Total | Last day | Who decides |
> |---|---|---|---|---|---|
> | Norden Green | Ethiopia Guji | 120 | €1,176 (€9.80/kg) | Sat 9 Jan | Ben alone |
>
> **To pass to Ben:** "Ethiopia Guji from Norden Green, 120 kg for €1,176, price holds until 9 January. Buy it, yes or no?"
>
> "Ben alone" assumes the €2,000 limit is per order. If it covers the whole month's buy, you'd need to approve too, as the three open quotes total €3,312.
>
> I noted this warning in `purchasing/told.md`. The spreadsheet is unchanged.

14 seconds, $0.07.

## marketing-acme: the newsletter

What the routine says:

> You are marketing-acme. Read the content calendar in `C:/Users/ana/Documents/acme/marketing/` (January is `january-2027.md`), your sheet `C:/Users/ana/OpenBot/Shared/ringroad/acme/marketing/area.md`, and `marketing/told.md` in that same company folder (make it if it isn't there).
>
> - A newsletter dated within the next 9 days that `told.md` doesn't list as shown: write the whole draft, save it in the `marketing/` folder, show it to Ana here for a yes or no, and note it in `told.md`. For the new Ethiopian, check `purchasing/area.md` first. Don't invent facts: leave out what you don't know and say so in one line.
> - The next 14 days reach past the calendar, with no calendar for that month: tell Ana once, and note it in `told.md`.
> - Otherwise write nothing and end with `openbot.routine_no_update`.
>
> Nothing goes out: Ana reads it first and sends it.

It read the calendar, the sheets and the log. Then it looked for the coffees that the shop sells, in Ana's folders and in the code, and found no list. So it wrote [a draft](company/marketing/newsletter-2027-01-06.md) with blanks where the coffees go, and left one line in the log:

> Newsletter of 6 January: draft for Ana to read, three coffee names still blank: marketing/newsletter-2027-01-06.md

It also noted in [told.md](company/marketing/told.md) that Ana had seen the draft, and ended with this:

> The draft of the 6 January newsletter is saved and logged, and I'm about to show it to you here.

**It never showed it.** The run's status was `succeeded`, so the setup turned the routine on. Ana heard about the draft from the [hand-over](what-ana-saw.md#3-the-hand-over).

31 seconds, $0.13.

## The same routine, after a change to the skill

The skill has [a rule](../../skills/ringroad/references/after-setup.md#routines-when-there-is-something-to-watch) for this now. What the person has to read goes whole in the run's last message, and whoever sets up the routine reads that message before turning it on.

I added the rule to the instruction above, put the files back as they were before the run, and ran it once more. This time the last message had the whole letter in it, between these lines:

> Here is the newsletter for Wednesday 6 January. It needs three coffee names from you: I found no list of what's on sale, so I left out names, tasting notes and prices.
>
> […]
>
> **Yes or no?** If yes, send me the three names in the order above and I'll put them in. Nothing has been sent.

31 seconds, $0.16. One run shows that the rule can work, and not that it always does.
