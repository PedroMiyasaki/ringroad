# Grow or close a team

Your job changes, the company changes, and the team changes with them. Say each of these to the chief if it has the skill, or to the agent that built the team. The steps that the agent follows are in [after-setup.md](../../skills/ringroad/references/after-setup.md).

## Teach the team something

> Everyone should know this: from January on, a box can hold tea. "Coffees" in the code means both.

A word, a rule, a decision with its reason, something that went wrong once. It becomes one line in the company's sheet and the same line in every bot. `check` names each bot that doesn't have it yet, and whoever builds or tests from then on gets it by itself.

How work goes can change too:

> Lin reviews everything in acme-infra now, and we release on Wednesdays as well.

That goes in the engineering sheet, and to the bots that it touches.

## Add a repo

> Add the repo in `C:/code/acme-mobile` to Acme.

The agent reads the repo and looks for a contract with the ones you have. It tells you in two lines what will exist and how many clicks it takes, and goes on. The new bot says hello over the bridge before anyone relies on it.

## Add an area

> I'm taking over hiring for engineering. I want a lead for that.

Describe it the way you did in the recording: what happens, how often, with whom, who decides. The area gets a folder, a lead and a line in the company's sheet, and the lead starts out knowing what every other bot knows. If another lead was doing part of that work, it hands over its open points.

Something you do once isn't an area. Give it to the chief, or to the lead it belongs to.

## Ask for a routine

> Every other Friday, look at which roasters are stuck in onboarding, and show me the next step for each.

A bot speaks only when somebody writes to it, or when a routine of its own runs. A team starts with the sweep, and with one or two more if your recording asked for them. Add another when something comes back on fixed dates, or when there is a page that somebody should watch. Each run that reaches a model spends your plan.

## Hand over a deploy

> From now on, chief-acme cuts the release of acme-web after I merge. Ask me first each time.

Until you say it in words, what you release by hand stays yours. What you need somebody else's yes for, you can't hand over. Start with the repo that is easiest to roll back. "Ask me first" can become "go ahead" later, when you trust it.

## Change a tool

> Move the code side of Acme from Orca to Claude Code.

The sheets, the tickets and the log stay where they are. The bots' instructions move, one name changes in `team.json`, and the bridge is proven again. Work that is under way ends in the old tool.

## Check the team

> Check Acme's team.

You get one small table: what works, what stopped being true, what waits for you. Once a month is enough. If your pstack is older than that, the agent offers you a newer one. You can also look yourself. Neither of these changes anything that you wrote:

```sh
node "<company folder>/bridge" check
node "<company folder>/bridge" sweep --all
```

If the chief's chat fills with news, say so. Some instruction still asks for it, and that instruction is what has to change.

## Bring the script up to date

The company folder has its own copy of the bridge, so an update of the skill doesn't change a team by surprise. To update a team:

```sh
npx skills@latest update ringroad -g
```

Then tell the agent: *bring Acme's bridge up to date*. Your sheets, your log and `team.json` stay as they are. If the playbook changed, the agent shows you the difference first.

## Bring pstack up to date

> Bring pstack up to date.

The pstack that the setup downloaded stays as it was that day. Your engineering bots do what it says, so a newer one comes in only when you ask, and the agent tells you what changed. If the new one lacks a file that your bots are sent to, nothing changes, and you hear why. A copy that you have as a plugin is updated in the tool it belongs to.

You can also do it yourself:

```sh
node "<company folder>/bridge" update-pstack
```

## Close the team

> Close Acme's team.

The agent shows what goes, what stays and what stops with it, and waits for your yes. What is worth keeping moves from the bots' memory to the folder of each area. Then the routines and the bots go, and you delete what only you can delete. The folder, the repos and pstack stay.
