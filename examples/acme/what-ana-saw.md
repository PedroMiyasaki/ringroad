# What Ana saw

Three messages, word for word. Between them Ana got five short lines, such as "All three clicks landed. Now I'm giving the two repo bots their instructions, before anything else reaches them."

## 1. The plan

A card with the title "Acme: build this team of five?" and two buttons, **Build it** and **Change something first**.

> Nothing exists yet.
>
> ```
> Ana
>  └─ chief-acme           [OpenBot]  leads engineering
>      ├─ marketing-acme   [OpenBot]  calendar, newsletter, Instagram
>      ├─ purchasing-acme  [OpenBot]  importers and quotes
>      ├─ acme-api         [Orca]     orders and stock
>      └─ acme-web         [Orca]     the shop
> ```
>
> - **First job:** the orders that arrive twice.
> - **On a clock:** weekdays 8:30, a check for stuck work. Mondays, `marketing-acme` brings the newsletter that's due and `purchasing-acme` warns about prices running out.
> - **Yours as before:** merging, the API deploy, anything that goes out. Merging acme-web puts the shop live, so never on a Friday.
> - **Access and cost:** all five get full access to this computer and run on your Claude account (Opus, max effort). The Orca two run commands and edit files without asking.
> - No bot for packing and customer replies: that's Lucia's work.
>
> I'll ask your Orca bot `helper` to set up the two repo bots. You'll have **3 clicks** near the end.

## 2. The clicks

A card with the title "Acme: your 3 clicks" and one button, **Done**.

> **1. OpenBot**
>
> chief-acme's settings, Permissions: turn on Local scripts. This lets programs on this computer send chief-acme messages, answer its ordinary approval cards and change its settings. It's how your repo bots reach it.
>
> **2. Orca, in helper's chat**
>
> On the acme-api card, press Create bot.
>
> **3. Orca, in helper's chat**
>
> On the acme-web card, press Create bot.

## 3. The hand-over

> **Acme is ready.** For code, start with `chief-acme`; for the rest, go straight to that lead.
>
> ```
> Ana
>  └─ chief-acme           [OpenBot]  engineering
>      ├─ marketing-acme   [OpenBot]  newsletter, Instagram
>      ├─ purchasing-acme  [OpenBot]  importers, quotes
>      ├─ acme-api         [Orca]     orders and stock
>      └─ acme-web         [Orca]     the shop
> ```
>
> **Waiting for you**
> - **Newsletter for 6 January:** `marketing-acme` has a draft. It needs your three coffees, how they taste, and your yes.
> - **Ask Ben by 8 January:** the Ethiopian from Norden Green (1,176 €) holds its price only until Saturday the 9th.
>
> **Good to know**
> - **Double orders:** I've handed this to `chief-acme`. The fix should reach you from `acme-api` as a pull request; you merge and deploy, but not on Friday the 1st.
> - **Your shop may not be going live on merge:** its deploy needs a lock file that isn't in the repo, and the command that updates it from the API points to a missing script. I saw this in the files and haven't run either. `chief-acme` can take it next.
> - **Password:** your note's transcript includes the shop's admin password. I copied it nowhere else, but change it.
> - **Tried:** messages reach both repo bots and come back, and both can get to GitHub. No code has been built or checked by the team yet; the double orders will be the first.
> - **Keep Orca open,** or its two bots stop.
