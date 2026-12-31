# 10. What everyone knows is in every bot

**Decided:** December 2026

Four to seven facts about the company, the ones that anybody there would call obvious and that a newcomer gets wrong, stand in every bot's own instructions, word for word. They go along to each session that builds or verifies. `company.md` holds the original, and `check` names each bot that lacks a line.

**What it replaced.** Facts that stood only in the company's sheet, where a bot found them if it thought of looking.

**Why.** A bot doesn't look up what it doesn't know that it doesn't know. An agent that never heard that an account isn't a person won't open a sheet to ask. Its instructions are in front of it in every turn, and a builder starts with nothing else. It is also what companies do with people: the first week is mostly this.

**What it costs.** The same lines in several places, and a few hundred tokens in every turn of every bot. When one changes, each bot changes its own copy, and a script has to look whether they did. Seven lines is the limit, because a long list is read like a licence agreement.

**What would change it.** A measurement, which I don't have: the same work with these lines and without them. Or tools in which several agents share one file of instructions.
