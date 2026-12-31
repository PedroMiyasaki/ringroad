# What Ana saw

Every card and the last message, word for word. Between them Ana got nine short lines:

- "The plan is nearly ready. One last check, on an OpenCode setting that affects whether bots can end up running twice."
- "Building it. First the OpenCode setting you approved, then the company folder."
- "Company folder is ready. Now writing each bot's instructions, with the same seven company facts in all six."
- "Instructions are written. Now the sidebar sections and the three OpenBot bots."
- "The three "Create bot" cards are waiting in Orca. Meanwhile I'm checking the OpenBot bots took their instructions and setting up the sweep script."
- "The three Orca bots and the Local scripts switch are done. One click didn't land: Linear isn't connected to `chief-acme` yet (Marketplace, Apps, tick only `chief-acme`). I'm carrying on without it."
- "The sweep script is in place. Now the real test: `chief-acme` loads pstack and sends a hello to each repo bot."
- "The bridge works in both directions. Next, what each repo bot answered, and a test run of the Friday summary routine before I turn it on."
- "The test draft is good, so both routines go on. Then a final check."

## 1. The plan

A card with the title "Your team at Acme: build these six?" and three buttons, **Build it, with that setting**, **Build it, leave OpenCode alone** and **Change something first**.

> Six bots. Nothing exists yet.
>
> ```
> Ana, head of engineering
>  └─ chief-acme         [OpenBot]  leads engineering, with pstack
>      ├─ partners-acme  [OpenBot]  new roasters: keys, test order, docs, sheet
>      ├─ support-acme   [OpenBot]  hard questions, known issues, Lucia's summary
>      ├─ acme-api       [Orca]     owns acme-api
>      ├─ acme-web       [Orca]     owns acme-web
>      └─ acme-infra     [Orca]     owns acme-infra
> ```
>
> **Check this:** a merge in `acme-infra` applies Terraform to staging **and production** by itself (`.github/workflows/apply.yml`, `-auto-approve`). The bots will treat that merge as a deploy.
>
> **All six start out knowing**
> - An account pays; a member is a person in it; a box is one delivery.
> - Roasters are partners, never customers.
> - No customer data in a ticket or a prompt.
> - Only Lucia's team writes to the offices.
> - The API goes out first and keeps working with the old web.
> - Postgres stays; decisions are in `docs/adr`.
> - You cut releases Tuesdays and Thursdays, never in the first week of the month.
>
> **Work:** you and Ben plan in Linear ENG → `chief-acme` briefs → a builder builds, a separate verifier runs it → you, Theo or Lin review → you merge and release.
>
> **On a clock:** weekdays 8:30, a script wakes `chief-acme` only if work stopped. Fridays 8:30, `support-acme` drafts Lucia's summary. Orca also has each of its bots look around every 4 hours on weekdays.
>
> **Access and cost:** they can use this computer as I do. The Orca bots run commands and edit files without asking. All run on your Claude account, Opus at max effort, on one plan.
>
> **I assumed:** "first week" means the 1st to the 7th. Intercom stays unconnected, so you paste questions without names.
>
> **Your clicks later:** 3 "Create bot" in Orca, 1 switch for `chief-acme`, 1 Linear connection. Maybe GitHub in Orca too.
>
> **OpenCode setting I recommend**
>
> `opencode service set disabled true`. Without it, an opencode command can start a second copy of a running bot. While on, OpenCode can't pair with another device. Undo: opencode service unset disabled.

## 2. The clicks

A card with the title "Your 5 clicks" and one button, **Done**.

> The three OpenBot bots exist. These are yours to press.
>
> **1-3. Orca, in helper's chat**
>
> Press "Create bot" on the three cards: acme-api, acme-web, acme-infra. Keep the names. This lets them work in your repos, without asking before commands.
>
> **4. OpenBot, chief-acme, Settings, Permissions**
>
> Turn on "Local scripts". Programs on this computer can then message chief-acme, answer its ordinary approval cards and change its settings. It is how repo bots reach it.
>
> **5. OpenBot, Marketplace, Apps**
>
> Connect Linear and tick only chief-acme (a new app starts on for every bot). Until then you paste issues.

## 3. The hand-over

> **Your team at Acme is ready.** Talk to `chief-acme`, or straight to a lead or repo bot.
>
> ```
> Ana, head of engineering
>  └─ chief-acme         [OpenBot]  leads engineering, with pstack
>      ├─ partners-acme  [OpenBot]  new roasters
>      ├─ support-acme   [OpenBot]  hard questions, Lucia's summary
>      ├─ acme-api       [Orca]
>      ├─ acme-web       [Orca]
>      └─ acme-infra     [Orca]
> ```
>
> - **Waiting for you:** Linear isn't connected (OpenBot, Marketplace, Apps, tick only `chief-acme`). Until then, paste it the issue.
> - **Tried:** `check` finds nothing missing. Messages reached all three repo bots and they answered, `acme-api` got a question up to the chief, and all three reach GitHub as `acme-coffee`.
> - **Not tried:** a real build and verify, and the chief waking from its 8:30 sweep. Start with a small issue: "Take this to a pull request."
> - **Friday's summary:** a test draft for 1 January is in `support-acme`'s chat. Check its "to confirm" marks before you send it. It now runs Fridays at 8:30.
> - **Still yours:** merges and releases. A merge in `acme-infra` reaches production.
> - **Releases:** today is the last release day before Tuesday 12 January, if "first week" means the 1st to the 7th. The latest commit on `main` in the API and web is already a release.
> - **Juniper:** their test order came back without the grind size, and "grind" appears nowhere in `acme-api` or `acme-web`. I noted it for `partners-acme`; nobody has started on it.
> - **Password:** the staging password is still in `transcript.txt`. I didn't copy it into the team's files. It's worth changing.
