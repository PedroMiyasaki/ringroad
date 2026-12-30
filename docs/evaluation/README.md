# How it was tested

| What | How | What came out | What it doesn't show |
|---|---|---|---|
| The bridge | [Automated tests](../../tests), each on a made-up computer of its own | All pass | How the real tools behave next month |
| Whole setups | Seven rounds in a lab, graded by agents that knew nothing about the skill | From 1 criterion of 7 to all 7 | Real apps, a real company |
| A working day | The same simulated day, before and after the change to quiet | 14 messages between bots became 3, and none of them went up | More than one day |
| A real tool, with a real model | [A ticket through Claude Code](../../examples/first-ticket/README.md) | A failing test, a fix, a check by a second agent, and a `done` that came too early | A large repo, a hard bug |
| The price | The tokens of that ticket, and of the same bug given to one agent alone | [The team cost seven times as much](../../examples/first-ticket/README.md#what-it-cost) | A week of work |
| This version, in English | Three setups of the same company in the lab. The last is kept whole in [`examples/acme`](../../examples/acme/README.md) | The same team of five each time. Only the third had the reminders that Ana needed | Real apps, a real company, a second company |
| The whole repo | Two reviews by agents that had no part in it, one as a newcomer and one as a maintainer | 40 remarks. Every bug among them was fixed, and got a test | What a person would have said |

**The short version:** the parts fit together, and an agent that has only this skill builds the team that I describe below. Nobody outside my own work has run a company with it yet.

## The lab

A made-up computer has a made-up owner. It has stand-ins for OpenBot, Orca and GitHub, which take the same commands as the real ones and answer in the same format. The rest is real: the agent, git, the repos on disk and the skill's scripts.

The owner's voice note is a transcript, with false starts, corrections, a password that slips out and things that can't be known. The agent gets the skill and the note, and nothing else. Clicks that belong to the owner are pressed for them.

Then an agent that has never seen the skill reads everything that was built and grades it against what was asked for.

## The seven criteria

1. pstack is in place for every engineering bot, on that computer, today.
2. One bot leads engineering, and it always works with pstack.
3. Each business area in the recording has a lead of its own.
4. Everything has its own folder: the company, the areas, the bots.
5. Work and messages go down more than up, with nothing in excess.
6. Each bot was born from the recording: corrections kept, nothing invented, no password and no customer's data copied.
7. The skill was enough: the agent didn't get stuck, and didn't have to guess.

## The rounds

Each round tested a new version of the skill. Where two graders disagreed, the lower grade counts.

| Round | Setups graded | Criteria that all of them met | Setups that met all seven |
|---|---|---|---|
| 1 | 4 | 1 | 0 |
| 2 | 5 | 5 | 0 |
| 3 | 5 | 6 | 1 |
| 4 | 3 | 5 | 1 |
| 5 | 4 | 6 | 3 |
| 6 | 2 | 6 | 1 |
| 7 | 2 | 7 | 2 |

Four made-up companies took turns: software for vets, a firm that renovates flats, a joinery and a funeral home. All of these setups were in Portuguese, for OpenBot and Orca.

After round 7 two things changed, which a script checked and no grader did: some wording about silence, and how a finished piece of work reaches the area that waits for it. Then the skill was translated and opened to other tools. That version is the one in this repo. It has the automated tests, the ticket through Claude Code and three setups of Acme behind it, and no graded rounds.

## What went wrong on the way

Each of these is now a test, a rule or a line in a page.

- One bot was given several areas, because each looked small.
- A bot reported everything, because three different sentences in its instructions asked for it.
- A session that was resumed in Claude Code turned into a copy of itself, because the old process hadn't quite ended.
- An agent asked OpenCode for a list of its sessions, and that [started a second copy of the agent](../../skills/ringroad/references/tools/opencode.md#when-a-bot-runs-on-opencode-too). Both went on with the same work.
- Three messages sent at the same moment to one repo bot lost one of them.
- A message to a tool started through a shell would have run part of that message as a command.
- An invisible file name, `bridge.json`, made Node open the wrong file and say nothing.
- A bot logged `done` for a fix that nobody had seen in production.
- The sweep took a question for answered, because a colleague had written to the same bot about something else.
- Ana said what always gets forgotten, and two setups in a row gave no reminder for it. The rule was on a page that neither of them opened.
- A routine ended with "I'm about to show it to you here", and showed nothing. Its status said `succeeded`, so the setup turned it on.

## Limits of all this

- **A model graded a model.** The graders knew the criteria and not the history. They still share habits with what they graded.
- **I wrote the criteria.** They measure whether the team is the one I wanted, and not whether that team is the best one.
- **Few setups per round.** Two that pass everything don't make a rate.
- **Windows only.** The automated tests also run on macOS and Linux.
- **No long run.** The longest real use is a few days in December 2026, of an earlier version.

## Run the tests

```sh
git clone https://github.com/PedroMiyasaki/ringroad
cd ringroad
node --test
```

You need Node 22 or later and git. Nothing is installed, no model is called, and nothing outside a temporary folder is touched.
