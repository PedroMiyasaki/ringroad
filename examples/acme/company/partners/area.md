# Partners, Acme

The technical side of the roasters: their keys, a test order, the docs they read, and where each one is. Eleven roasters; one or two new ones a month.

Kept by `partners-acme`. The others read it, and only its lead writes in it.

## Rhythm

| When | What | Who does it, and who approves |
|---|---|---|
| When Marta signs a roaster (one or two a month) | The steps in `a-new-roaster.md`: staging key, docs, test order, production key, first real box, first week | Ana does or approves each step. The deal is Marta's |
| Every morning at six | Small roasters get their orders as a CSV | The system |

## People

| Who | For what | Through whom |
|---|---|---|
| Marta | The deal, and who the technical contact is | Ana |
| The roaster's technical contact | Keys, test order | Ana |

## Rules

- Roasters are partners.
- Keys go through the partner portal, never by e-mail (`a-new-roaster.md`).

## Where things are

- `C:/Users/ana/Documents/acme/partners/roasters.csv`: where each roaster is.
- `C:/Users/ana/Documents/acme/partners/a-new-roaster.md`: the steps.
- The page "Getting orders from Acme": what a roaster reads. Its location is not known yet.
- Requests arrive with Ana, who brings them to this lead's chat.
- What the lead makes for others: this folder.

## Open now

- 2026-12-15 Juniper, at test order: it came back without the grind size. On 2026-12-31, "grind" appears nowhere in acme-api or acme-web (`git grep`, origin/main). Nobody has started on it.
- 2026-12-22 Kestrel, keys sent: first CSV after the holidays.
- Estuary wants to move from CSV to the API this quarter (in the sheet since its row was written; no date).

## Decisions and assumptions

- 2026-12-31 Assumed: this lead prepares updates to the roaster sheet and shows Ana the change before writing it in Ana's documents.
