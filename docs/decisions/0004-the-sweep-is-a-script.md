# 4. The sweep is a script

**Decided:** December 2026

`sweep` reads the log and the tickets, and lists what stands still: questions without an answer, work that is stuck, work that went silent for two working days, work that is done and that somebody was waiting for. The chief wakes only when the list isn't empty.

**What it replaced.** A routine in which the chief asked itself, every morning, whether anything had stopped.

**Why.** Finding a ticket that says `started` and has no line since Tuesday is arithmetic. A model does it worse, and charges for it every day, including the days when there is nothing to find. What to do about it does need judgement, and that is when the chief wakes.

**What it costs.** The script knows only what is written. A bot that logs `started` every day and gets nowhere looks healthy to it. A tool without a way to put a script in front of a routine has to wake its bot each time, and the bot runs the script itself.

**What would change it.** Kinds of stopping that matter and that no rule can find in the log.
