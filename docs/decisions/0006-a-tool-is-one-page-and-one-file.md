# 6. A tool is one page and one file

**Decided:** December 2026

What the skill knows about a tool is in `references/tools/<tool>.md`. What the bridge knows is in `scripts/bridge/tools/<tool>.mjs`, and a tool without that file still works: the bridge writes the messages, and somebody passes them on. The recipe, the playbook, the templates and the rest of the bridge don't depend on any tool.

**What it replaced.** A skill that was written for one pair of tools, with their names on every page.

**Why.** These tools change every week, and one of them changed its name while this was being written. A change in one tool should touch one place. A person whose tool isn't here should be able to add it without understanding the rest.

**What it costs.** The recipe says "make the bots" where it could give the exact call, so an agent opens two more pages. Whatever only one tool can do well gets less attention than it would in a skill made for that tool.

**What would change it.** If one pair ended up with nearly all the users, a version written for it alone would be shorter.
