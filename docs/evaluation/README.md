# How it was tested

| What | How | What came out | What it doesn't show |
|---|---|---|---|
| The bridge | [Automated tests](../../tests), each on a made-up computer of its own | All pass | How the real tools behave next month |
| Whole setups | Seven rounds in a lab, graded by agents that knew nothing about the skill | From 1 criterion of 7 to all 7 | Real apps, a real company |
| A working day | The same simulated day, before and after the change to quiet | 14 messages between bots became 3, and none of them went up | More than one day |
| A real tool, with a real model | [A ticket through Claude Code](claude-code.md) | A failing test, a fix, a check by a second agent, and a `done` that came too early | A large repo, a hard bug |
| This version, a setup | The same company in the lab, again after every change. The last one is kept whole in [`examples/acme`](../../examples/acme/README.md) | The same team of six each time | Real apps, a real company, a second company |
| This version, at work | One feature across two repos, from the issue to production, by [the team that came out](../../examples/first-feature/README.md) | Both parts live and working together, after three releases by hand, and a list of what I would change | Large repos, several features at once, a month of it |
| The price | That feature, and the same issue given to one agent alone, three times | [The team cost thirty times as much](../../examples/first-feature/README.md#one-agent-alone) | A week of work |
| The whole repo | For 0.1.0, two reviews by agents that had no part in it, one as a newcomer and one as a maintainer | 40 remarks. Every bug among them was fixed, and got a test | What a person would have said |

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

After round 7 two things changed, which a script checked and no grader did: some wording about silence, and how a finished piece of work reaches the area that waits for it. Then the skill was translated and opened to other tools, and that was 0.1.0.

## This version

0.2.0 builds the team from somebody's job, and not from the problems of the week. That changed the recording, the templates and the playbook, so the rounds above say little about it. It has no graded rounds yet. What it has is one company, Acme, set up again and again in English, and a feature sent through the team each time, with me reading along as Ana:

| What I saw | What changed in the skill |
|---|---|
| A repo bot briefed its builder from an old copy. A colleague had merged in the meantime | Everybody fetches before they read a repo, each time |
| The ticket for two repos was closed when the first part was in | It stays open until both bots have said so |
| With the API live, its bot waited for somebody to say who builds the page. The brief had said that already, so nothing moved | The script says whose turn it is now, and that passing it on needs nobody's yes |
| The page said "paused until" months before the pause began. Two verifiers passed it, because the brief had dictated the sentence | A brief says what will be true and leaves the solution to the builder. A verifier also uses the result the way its people will |
| A builder merged tests together to stay under the 300 lines that Acme asks for | Over the limit, a change is split, or says why it can't be. Tests are never cut to make it fit |
| Ana got nine long messages about steps that had gone well | A turn that only moves the work on ends with one short line |
| The sheet still said that a page didn't exist, a day after it was built | When a repo bot logs `done`, the script asks whether the sheet is still true |
| A bot kept its builder's task beside the ticket, under the same number, and the script couldn't tell which one the ticket was | The ticket is the file that has a state |

Two setups along the way stopped because of the lab, where a stand-in didn't answer the way the app does. They are not in the count of anything.

### What the last run changed

The last of those runs is [the feature](../../examples/first-feature/README.md) that you can read whole. Its page says what I would tell that team to change. This is what became of it.

To see whether a new text helps, I took that run back to the morning and gave `acme-api` the new instructions. Then it got the same brief once more, with the same repo and the same model, up to its ready pull request. It took three tries, and the first two are in the table as well.

| What I saw | What changed in the skill | And then |
|---|---|---|
| Ana got 43 messages, 36 of them from the two repo bots | Until the pull request is ready, a turn ends with one short line and nothing else. The result has 120 words at most | Five messages for that step, as before. They had 660 words, and now they have 177 |
| With only that changed, a verifier passed the pause until the year 9999, which the one before had found. I asked a second one, and it passed it too | A verifier is told to try to break the change: with the largest value and the smallest that somebody can give it, with nothing, twice in a row, and with what it depends on switched off | Four verifiers with that line looked at the faulty code, and all four found it. I wrote it knowing what had been missed, so it says little about other faults |
| Told to break it, the verifiers failed the same change three times. Two of those faults were real. The third needed a value that nobody can send, and a fourth round began | A fault counts when somebody can run into it. And two fixes are the end: then the bot brings Ana what is left, and the question behind it | That value was listed as "not blocking". The one real fault was fixed, the second check passed, and it ended there |
| The page was checked seven times, three of them after a reviewer had approved it | A pass ends the checking | Seen on the API, as above. The page wasn't tried again |
| Two verifiers wanted the same port, and one of them stopped the server of the other | Each takes a port that it saw free, and stops only what it started | Three of them ran at once. One found its port taken, left that program alone and took another |
| The contract moved after the other repo had been told, and the bot asked Ana whether to say so | The script says it when the word goes out: if any of that changes, tell them again, and that needs nobody's yes | The builder changed only the layout afterwards, noted that it still said the same, and asked nobody |
| Both bots waited for the other one's `done`, so nobody closed the ticket | Each logs it for its own part, and the script says so | Only an automated test |
| The chief had asked to be told, was told, and then confirmed what both sides knew | A ticket names what the chief wants to be woken for, and that something is ready isn't it | Not tried again |

The step took as long as before, and cost $0.64 instead of $1.30. It is one step of one feature, a few times over. That shows that the words do what they are for, and not how often.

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
- The owner of a company said what always gets forgotten, and two setups in a row gave no reminder for it. The rule was on a page that neither of them opened.
- A routine ended with "I'm about to show it to you here", and showed nothing. Its status said `succeeded`, so the setup turned it on.

## Limits of all this

- **A model graded a model.** The graders knew the criteria and not the history. They still share habits with what they graded.
- **I wrote the criteria.** They measure whether the team is the one I wanted, and not whether that team is the best one.
- **Few of everything.** Two setups that pass, or three verifiers, don't make a rate. This version has only been seen with one made-up company, and mostly with the smallest model.
- **I played the people.** Ana, Ben and Lin decide and review in the feature, and I wrote what they say. I had read the code by then.
- **Windows only.** The automated tests also run on macOS and Linux.
- **No long run.** The longest real use is a few days in December 2026, of an earlier version.

## Run the tests

```sh
git clone https://github.com/PedroMiyasaki/ringroad
cd ringroad
node --test
```

You need Node 22 or later and git. Nothing is installed, no model is called, and nothing outside a temporary folder is touched.
