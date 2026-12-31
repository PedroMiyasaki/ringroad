# OpenBot, for the bots

[OpenBot](https://openbot.run) is a desktop app. Every bot is an agent with its own chat, folder and `AGENTS.md`, and it can run on many model providers. Its name in `team.json` is `openbot`.

**Tried.** An earlier version of this team did real work on OpenBot in December 2026. The setup was then run many times in a lab, on Windows, with real bots and scripts and a stand-in for the app. **Not tried yet:** this version with the real app from start to finish, and macOS or Linux.

## The tools

OpenBot's own tools do all of it. Find them with `openbot.tool_search`, load their schemas with `openbot.tool_describe {"names": [...]}`, and run them with `openbot.tool_call {"name": "openbot.<tool>", "arguments": {...}}`. When a schema disagrees with this page, the schema is right.

## Look first

| Call | What you want from it |
|---|---|
| `list_agents` | Is somebody already doing this company's job? Is a name taken? What do the person's bot names look like? |
| `list_sections` | Is there a section to reuse? Lowercase or capitals? |
| `read_agent` with no id | Your own access, and under `mcpServers` the apps that are connected, such as the company's tracker. A new agent is born with your access |
| `list_models` | Which providers are connected, and which models each lists. If the one you need isn't there, it says where the person connects it |

If the person has a skill or written rules of their own for making bots, those win on names, tone and descriptions.

## Ask for the yes

On one card, with `openbot.ask_ui`. The whole plan goes in `preview`, which shows Markdown. A card with only the names would get a yes to names:

```json
{"block": {"type": "confirm", "title": "Your team at Acme: build these five?",
  "preview": "<the whole plan, like the one in SKILL.md>",
  "fields": [
    {"label": "pstack, which isn't here yet", "value": "The playbooks the engineering bots work with. I'd download it from github.com/cursor/plugins into a folder of yours."}],
  "actions": [
    {"id": "build", "label": "Build it", "style": "primary"},
    {"id": "change", "label": "Change something first"}]}}
```

The list of clicks in step 8 is a card of the same kind, with one field for each click and a single `Done`. An answer in words counts as much as a button.

## The company folder

`<OpenBot>/Shared/ringroad/<company>/`, normally `~/OpenBot/Shared/ringroad/<company>/`. Every agent can read OpenBot's shared folder. With the folder there, `check` also finds each agent's `AGENTS.md`. If the company's material can't be readable by the person's other agents, use a folder the person names and give it only to this company's bots.

## Make the bots

**The sections.** One for the company, and inside it one for each area, engineering included. `create_section {"name": "<company>"}`, then `create_section {"name": "<area>", "parentId": "<the company's sectionId>"}`. Reuse a section that matches, in the style of the ones the person already has. A thin team has one bot here, so the company's section is enough.

**The instructions** go into `<company folder>/setup/<bot name>.md` first, from the templates.

**The bots.** `create_agent` for the chief, then for the lead of each area:

| Field | What goes in it |
|---|---|
| `name` | `chief-<company>`, `<area>-<company>`. Follow a naming rule of the person's if you know one |
| `title` | A few words: "Engineering lead, Acme" |
| `description` | Two or three sentences for the *other* agents: which area it leads, what it leaves to its colleagues, when to come to it |
| `avatarHue` | One colour for all bots of this company, different from the neighbours' |
| `provider`, `model`, `reasoningEffort` | All three or none. With none of them, the new bot gets yours. With a provider and no model, it gets that provider's default, which may be a model nobody chose |
| `folders` | Only when the bot has to change files in a folder of the person's outside OpenBot. The person approves a card |
| `initialMessage` | Its first task, below. It shows up in the new bot's chat, so write it like a person |

If the provider is OpenCode, propose [one setting](opencode.md#when-a-bot-runs-on-opencode-too) to the person first. Without it, an `opencode` command that somebody types can start a second copy of a bot.

The first message to the chief, in the person's language:

> Hi chief-acme. You lead engineering at Acme. Your instructions are ready in `<company folder>/setup/chief-acme.md`: copy that file, as it is, to `AGENTS.md` at the root of your workspace. Then read it, `<company folder>/company.md` and `<company folder>/engineering/area.md`.
>
> After that, introduce yourself to Ana in three or four lines: who you are here, what you already know about Acme and how work goes there, and the one thing you need first. Then call `openbot.show_setting` with `agent.local-scripts`, and tell Ana in one sentence that this switch lets your repo bots reach you when they are stuck or need a decision. Don't start any other work yet.

The chief has to make that call itself: `show_setting` opens the settings of whoever calls it. An area lead gets the same first paragraph with its own name, file and area, and then introduces itself: what it leads, what comes back there and when, and what it would prepare first.

**After they exist:**

1. `assign_agent_section {"agentId", "sectionId"}` for each bot, and the ids go in `team.json`.
2. Check that `<OpenBot>/Agents/<agentId>/AGENTS.md` is there and equals the prepared file. The bot copies it in its first turn, so look again at growing intervals. If a few minutes pass without it, put it there yourself.
3. `update_profile {"agentId", "computerUse": false}`, unless a bot's work needs the screen.
4. **Access.** The chief keeps the access it was born with, since it runs the bridge. On a Mac, add `"access": "workspace"` for the area leads: they still reach the shared folder, and only the person can widen that again. They can't reach the coding tool that way, so their news for a repo bot goes through the chief. On Windows and Linux OpenBot can refuse that limit, depending on the provider. Then they keep the access they were born with, and the plan says so.
5. **Browser profile,** only when the context shows these bots signing in to sites with the company's own accounts: `set_browser_profile {"agentIds": [...], "profile": "named", "name": "<company>"}`. It raises one card, which counts as a click.
6. **This skill,** for the chief: `install_local_skill`. Later, "add this repo" works in the chief's own chat.

Until the hand-over, these bots are yours to correct. After it, they own their instructions.

## The phrases for their texts

| In the templates | Here |
|---|---|
| How this tool writes to another bot | `openbot.send_message`, with `expectsReply: false` unless you can't go on without the answer. By default the answer comes back by itself, as one more interruption |
| How a turn ends silently | End your turn with `openbot.routine_no_update` and no text, because what you write here reaches <Person> |

## The sweep

A routine of the chief's, with a script in front of it. On a day when nothing stopped, no model runs.

1. You create it: `create_routine {"agentId": "<chief id>", "name": "sweep-<company>", "schedule": {"kind": "weekdays", "time": "08:30"}, "active": false, "instruction": "..."}`.
2. The chief puts the script in front, because only the owner of a routine can. Send it this: *Save a script called `sweep.cmd` in `scripts/`, in your workspace, with this one line: `@node "<company folder>/bridge" sweep --gate`. Then run `openbot.update_routine` on your routine `sweep-<company>` with `"checkScript": "sweep.cmd"`.* On a Mac or on Linux it is `sweep.sh`, with `#!/bin/sh` above, no `@`, and `chmod +x`.
3. `test_routine` skips the script and wakes the bot, so it proves the instruction. Run the script by hand to prove the script, as `./scripts/sweep.cmd`: without the `./`, Git Bash and PowerShell don't find it. Turn the routine on at the hand-over: `update_routine {"agentId", "routineId", "active": true}`.

The instruction, in the person's language:

> You are chief-acme. The list that comes with this run is what stopped at Acme, from the log and the tickets. For each line, see where it stands: `node "<company folder>/bridge" read <repo bot>`, or a message to the lead of the area.
>
> - Waiting for you: answer it now, with `node "<company folder>/bridge" down <repo bot> --work <ticket> '<answer>'`.
> - Stuck, never started or gone quiet: help that bot go on, or hand the work to who can.
> - Ready or merged, and still waiting for Ana: one line to Ana, with what to press or run.
> - Done, and an area was waiting for it: tell that lead.
>
> Settle by yourself what can be undone. Write to Ana only for something Ana has to do: three lines at most, with what you recommend. Otherwise write nothing and end with `openbot.routine_no_update`. If the list says that the script failed, repair that first.

If the script fails, OpenBot wakes the bot with the error, so a broken sweep can't pass for a quiet day.

**The routine of a lead,** when the plan has one, is made the same way, with that lead's `agentId` and no script in front. `../after-setup.md`, "Routines", says what goes in its instruction. It stays off until `test_routine` has shown a good run, and you can't open another agent's chat to see one. So send that lead this: *Copy the last message of your run of `<routine>` to `<company folder>/setup/<routine>.md`, word for word, and end without a text. `openbot.history_search` finds it.* Read it there, and then turn the routine on.

## What only the person can switch

- **Local scripts,** for the chief only: the chief's settings, Permissions. It is `"wake": "app"` in `team.json`. Say what it opens, in plain words: programs on this computer can then send this agent messages, answer its ordinary approval cards and change its settings. Cards that only the owner may answer stay with the owner. It accepts 30 messages an hour unless changed.
- **Apps,** the company's tracker among them. In Marketplace, Apps, the person connects each one, and ticks which bots get it: a new connector starts on for every agent, also those of another company. The chief needs the tracker. A lead needs the app where its area lives. Until it is connected, the person pastes what matters, and the bot's text says so.
- **Access,** when `check` says that the chief can't reach the coding tool.
- **A webhook's secret,** when the coding tool is on another computer. `create_webhook_routine` works only in a turn that a person's message started, and the person makes the secret in that routine's editor.

## If you are the chief yourself

Your instructions go in your own `AGENTS.md`, below what the person already wrote there. Move yourself to the engineering section, unless the person already gave you a place, and bring your title and description up to date with `update_profile`. Your name, colour, access and model stay as they are. What a page asks of the chief, you do.

## Taking it down

`delete_routine` for each of the company's routines. `delete_agent` once, with all the ids: it raises one card, can't be undone, and takes their chats and files with it. Leave your own id out if you are the chief. Deleting a section keeps its agents.
