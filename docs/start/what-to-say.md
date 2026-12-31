# What to say in the recording

Talk the way you would explain your job to a good colleague who starts on Monday. Say how things work there, and not what is on fire today: you are describing a place for a team to work in, and the work comes later, the way it always does.

Five to ten minutes is plenty. Any app can turn it into text, and the text doesn't have to be clean. You don't need an order, and you don't need to say how many bots you want. That comes out of what you describe.

## Eight things worth saying

1. **Your job there.** Your title, what you answer for and to whom. What you decide alone, what you decide with somebody else, and what isn't yours. The team gets your authority and not a bit more.
2. **The company.** Its name, what it does and for whom, how many you are, and what matters this quarter.
3. **How work goes from an idea to production.** Who decides what gets built, and when you meet. The tracker, its states, and what an issue needs. How a branch and a pull request look, who reviews, who merges. How it goes live, by whose hand, and when nothing does.
4. **What else you look after.** Partners, support, hiring, vendors, compliance: each one by itself, with what happens in it, how often, with whom, and who approves. Each one gets a lead of its own.
5. **The repos.** Where each one is, what it does, and which one relies on another.
6. **The systems.** Where tickets, documents, conversations and alerts live, and where a bot may write.
7. **What everyone there knows.** Words that mean something special at your company. Rules that never bend. Decisions that stand, and why. What went wrong once. What is sensitive. Every bot starts out knowing this.
8. **Your own way.** How you like to be spoken to, which tools and models you use, and names that you already chose.

Leave out what you don't know. A blank in a sheet is better than a guess, and the bots ask when they need it.

If you have only two minutes, take 1, 3 and 7. They are what an agent can't find in the repos.

## What not to say

Say no passwords and no keys. Say what they are called and where they are kept. If one slips out, the agent doesn't copy it, and tells you that it is in the recording.

Your customers' personal data doesn't belong there either. "One of our biggest accounts is waiting for an answer" is enough.

A bug or a deadline doesn't hurt. The agent writes it down where it belongs, and starts nothing.

## What a sentence turns into

These come from [Ana's recording](../../examples/acme/transcript.txt), and from what the agent built with it.

| Ana said | It became |
|---|---|
| "What we build isn't only my call. Ben is our product manager, and Ben decides what goes in, with me in the room, and I say what it costs." | The chief promises nobody a feature. It can "do what Ana can, never more", and Ben is reached through Ana |
| "Everything lives in Linear […] if it isn't in Linear nobody builds it." | The issues stay there. A brief for a repo bot carries the issue's key, such as `ENG-142-short-name.md` |
| "Mondays and, no, sorry, Tuesdays and Thursdays, and never in the first week of the month, because that's when the invoices go out." | One line in all six bots, with the correction and the reason in it |
| "One is the roasters. […] The deal itself isn't mine, that's Marta's." | `partners-acme`, which looks after their keys, their test orders and their docs, and stays out of the deals |
| "And on Fridays I owe Lucia a summary" | A routine of `support-acme`. Every Friday at half past eight [a draft](../../examples/acme/first-run.md) is there, and Ana sends it |
| "last March we shipped the two together and the offices couldn't log in for half a day" | "The API always goes out first and keeps working with the old web", in every bot, and in front of whoever builds or tests |
| "Show me evidence, not opinions. One question at a time." | The way all six talk to Ana |
| "Oh, and the staging password is […] no, actually, forget that" | Nothing in any file, and a line in the hand-over: change it |

## With less than that

One sentence works too: *"Set up ringroad for Lumen."* You get a chief and one repo bot, and the chief's first question is where the code is. The rest can come later, one area at a time.
