# 5. pstack is read by path

**Decided:** December 2026

`node "<company folder>/bridge" pstack` finds pstack on the computer and prints which files to read. Nothing is installed in any tool, no settings file changes, and no bot's instructions contain the path.

**What it replaced.** Installing pstack as a plugin in each tool, with a path in each bot's text.

**Why.** Its authors support two tools, and a team here may use others. Every agent can read a Markdown file. When the folder moves or a newer copy arrives, one script finds it, and no bot's instructions go stale. The person's own setup of the tool stays as it was.

**What it costs.** One more command at the start of a session. A tool that has pstack as a plugin offers shortcuts that a bot reading by path doesn't use. The table that translates its names for other tools is mine, so it has to be kept up when pstack changes. And a downloaded copy grows old until somebody asks for a newer one. That is on purpose: the bots do what it says, so a change in it is somebody's decision.

**What would change it.** pstack supporting the other tools itself. The table could then go.
