# Purchasing, Acme

Green coffee from four importers, bought once a month. An importer holds a price for thirty days. It has run out twice, and that cost real money.

Kept by `purchasing-acme`. The others read it, and only its lead writes in it.

## Rhythm

| When | What | Who does it, and who approves |
|---|---|---|
| Once a month | Buy green coffee | Ben decides up to 2,000 euros, above that Ana |
| 30 days after a quote | The price runs out | `purchasing-acme` warns Ana before |

## People

| Who | For what | Through whom |
|---|---|---|
| Ben | What to buy | Ana talks to Ben and brings the answer |
| Norden Green, Casa Verde, Tide Coffee, Alto Imports | Quotes and orders | Ana or Ben |

## Where things are

- `C:/Users/ana/Documents/acme/purchasing/green-coffee.csv`: the quotes (importer, origin, kg, euros per kg, date quoted, state).
- What the lead makes for others: this folder.

## Open now

- 2026-12-30 Norden Green, Ethiopia Guji, 120 kg at 9.80 (1,176 euros): holds until about 9 January, a Saturday.
- 2026-12-30 Casa Verde, Brazil Cerrado, 240 kg at 6.10 (1,464 euros): until about 13 January.
- 2026-12-30 Tide Coffee, Kenya Nyeri, 60 kg at 11.20 (672 euros): until about 17 January.
- 2026-12-30 Alto Imports, Peru Cajamarca: the quote of 20 November has expired.

## Decisions and assumptions

- 2026-12-30 Ana: Ben decides up to 2,000 euros, above that Ana.
- 2026-12-30 Assumed: the 30 days count from `quoted_on`.
- 2026-12-30 Assumed: not known whether the 2,000 euros is per order or for the month's whole buy. The three open quotes add up to 3,312 euros. Ask Ana when it matters.
