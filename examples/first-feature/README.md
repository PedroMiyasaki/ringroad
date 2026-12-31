# One feature, all six stages

The team from [the other example](../acme/README.md) gets its first piece of work: an office that closes for the summer can pause its coffee. It touches the API and the page, so two repos and two bots.

Ana pastes the issue to the chief at nine minutes past four. Two hours and thirty-eight minutes later both parts are in production, somebody has seen them there, and the ticket is closed. A minute after that, the support team's answers are written. Ana wrote eight messages in all that time.

| | |
|---|---|
| [conversation.md](conversation.md) | Everything that Ana wrote and read, word for word |
| [brief.md](brief.md) | What the chief handed to both repo bots |
| [log.md](log.md) | What happened, one line for each event, and who wrote to whom |
| [pull-requests/](pull-requests/acme-api-216.md) | Three pull requests, with their reviews. The code lies beside each of them |
| [verifiers.md](verifiers.md) | What ten verifiers answered |
| [lines-for-lucia.md](lines-for-lucia.md) | What the support lead wrote for the people who answer the offices |

## The six stages

**Plan.** Ana and Ben did that on Monday. The issue says what offices need, why, and what isn't for now. It doesn't say how.

**Design.** The chief read the repos before it handed out anything, and came back with five questions. This was in the second one:

> Nothing in acme-api calls `planNextBox` except its test, and its store is in memory.

So the job that plans the boxes every night ran on a server, and its code was in no repo. One of Ana's engineers put it there, and only then did the work start. [The brief](brief.md) builds on that job, and on a rule that Ben gave: a box that is already planned still goes out, "because the roaster has seen it".

**Build.** Each repo bot started a builder, in a worktree of its own. The API went first. As soon as the page had something to build on, the API's bot told the page's bot, and that was the one message between them.

**Test.** Every pull request went through Acme's own checks, then through a verifier that had written none of it and ran it, and then to one of Ana's engineers. [Who found what](#who-found-what) is below.

**Deploy.** By hand, the way Acme does it. Ana merged three pull requests and cut three releases: the API with the pause, the API again with honest errors, and the page. No bot merged or released anything.

**Maintain.** After each release the repo bot looked at production itself, on the account that Ana had named for it. Then `support-acme` read the ticket, the log and the released code, and wrote [the answers for Lucia's team](lines-for-lucia.md). It also had a question for Ana, which is the next issue: should Lucia's team be able to end a pause?

## Who found what

| Who | What |
|---|---|
| **The chief**, before there was any code | The job that plans the boxes was in no repo |
| **The first verifier of the API** | A pause until the year 9999, which is how people write "until further notice", made that job plan one more box every night, for a day that doesn't exist |
| **The first verifier of the page** | The page crashed for an account without a subscription |
| **Lin**, one of Ana's engineers | With the API stopped, *Pause* loaded the page again and saved nothing: "No pause, and not a word about it" |
| **The third verifier of the page** | The API answered *not found* to every fault of its own. With the database down, the page would have looked as if nothing was paused |
| **The third verifier of the API** | One kind of broken record stops the whole server. It had been like that before, so it became an issue of its own |

**Keep the review by your own people.** A verifier had passed that page a minute before Lin opened it, with a longer list of checks than anybody would do by hand. Lin used it the way an office does.

The line after Lin's shows what the chief is for. The API was live by then, and the page's bot couldn't fix it in its own repo. So this went up, as the only decision of the day. The chief looked into the code before it believed it, decided what was its own to decide, and left the rest to Ana:

> **One question for you:** do you want the 500 fix released before the web?

## One agent alone

The same issue, the same repos, the same model, and nobody to ask. I ran it three times. A fourth run isn't counted, because that agent came across a team's branches for the same issue on my computer, and looked into them.

| | The team | One agent alone, three times |
|---|---|---|
| Price | $8.25 | $0.19, $0.28 and $0.32 |
| Time | 2 h 38 min, with Ana in between | 6 to 8 minutes |
| A box that is already planned | Still goes out, as Ben decided | Taken back, all three times, though the roaster has seen it |
| A pause that starts today | Works | Refused, all three times |
| A pause until the year 9999 | Refused | Accepted, all three times, and then a box every night for a day that doesn't exist |
| The page while the API is stopped | Says what it can't show, and keeps the days that were typed | *Unexpected end of JSON input*, or no form at all, or a button that does nothing |
| An account without a subscription | Right, after a verifier had sent it back | Right, the first time |

Each of the three ended with a good list of what it had guessed, and that list was close to the chief's five questions. The difference is that the chief asked them before anything was built.

So for one feature, sit down with one agent and answer its questions yourself. It costs a thirtieth, and you are the one who asks "and if the API is down?". A team is for the weeks in which you can't sit beside every piece of work.

## What it cost

At list prices for Claude Haiku 5.5, the smallest model:

| | Sessions | Price |
|---|---|---|
| The chief | 1 | $0.15 |
| The two repo bots | 2 | $1.59 |
| Builders | 9 | $2.41 |
| Verifiers | 10 | $4.08 |
| The support lead | 1 | $0.02 |
| **The team** | **23** | **$8.25** |

Half of it went into checking. Some of that was too much, as the second point below says.

## What I would tell it to change

- **It talks too much to Ana.** Eight messages went out, and 43 came back, with 8,100 words. The page's bot asked eleven times whether its pull request may be that large. Its instructions want one short line when a turn only moves the work on, and this small model didn't keep to them. Part of it is mine: Ana didn't open that chat before the page was ready.
- **It didn't know when to stop.** The page was checked seven times. After the fourth check Lin had approved it. What came after was about the words of one message, a line that needed a reload, and a button that waited for a slow answer. The sixth check passed too, and the bot started one more round all the same.
- **It was quiet until the first decision.** In the first hour and a half the bots wrote three messages to each other. In the half hour after that it was twelve. The chief had asked to be told, so it was told, and then it confirmed what both sides knew.
- **Nobody closed the ticket.** Both bots had seen their part live, and each of them waited for the other to say *done*. Ana had to tell them.
- **One verifier stopped the server of another.** Both wanted the same port. The bot reported it by itself, and the chief told both sides what to do.
- **Two of the three pull requests are too large.** Acme wants less than 300 lines. One adds 381 and the other 478, and two thirds of that are tests. Both bots said so, and Ana let it pass.
- **There is something useless in it.** The page's repo makes its client from the contract, and learned to make the call for a pause. The last rounds then wrote that call by hand. The pull request says so, and Lin wants it used or gone.
- **It calls Lin "she".** Nobody had said so.

The first five of these changed the skill. This team was set up before that, so its files don't have it yet. [How it was tested](../../docs/evaluation/README.md#what-the-last-run-changed) says what changed, and what came of it when the same step ran again.

## What was real

| Real | Stand-in |
|---|---|
| Every bot, builder and verifier: Claude Haiku 5.5 in Claude Code, with the instructions that the setup had written | OpenBot, Orca and GitHub: programs that take the same commands and answer in the same format |
| The code, its tests, git, and the browser in which the verifiers tried the page | Acme, and its three small repos |
| Production: the released version of both apps, running on my computer | The servers |
| | The people. I played Ana, Ben, Lin and Theo. I read the code and tried the page before I wrote what they say. And I had seen an earlier team do the same feature |

The bots say that their builders run on Opus, because that is what the setup had planned. The lab ran all of them on Haiku. The links to `github.com/acme-coffee` lead nowhere.

Three steps ran twice. My stand-in for GitHub had named the wrong person for a merge, two bots noticed, and one of them stopped to find out who had done it. I corrected the program and took those steps back.

I changed one thing in these files: the paths say `C:/Users/ana`, where they said the folder of the lab.
