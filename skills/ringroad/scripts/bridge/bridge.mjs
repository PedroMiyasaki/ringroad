#!/usr/bin/env node
// The bridge of a company of bots. It takes work down to the bots that own the repos, brings their questions up, and
// keeps the log that makes most messages unnecessary. No dependencies, no secrets, and no model: it costs no tokens.
//
//   node "<company folder>/bridge" <command>
//
// Who is who stands in team.json, in the company folder. Without it, as in the skill's own copy, only what prepares a
// computer works: check, open, pstack, install-pstack, update-pstack and init.

import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { BRIDGE, CALL, Stop, forward, isFile, oneLine, readText, shorten } from "./lib/base.mjs";
import { check } from "./lib/check.mjs";
import { EVENTS, FOLDER, LOG_LINE, everyoneKnows, findWork, keep, lineWith, loadCompany, needCompany, notShared, partsLeft, partsOf, pull, push, reach, readLog, repoBot, someone, stateOf } from "./lib/company.mjs";
import { LONG, QUESTIONS, UP, introduction, newsMessage, questionLine, questionMessage, workMessage } from "./lib/messages.mjs";
import { installPstack, playbookNames, pstackLines, updatePstack } from "./lib/pstack.mjs";
import { answerTo, deliver, readSession, sessionsOf } from "./lib/sessions.mjs";
import { sweep } from "./lib/sweep.mjs";
import { parsePair, toolsOf } from "./lib/tools.mjs";
import { callWebhook } from "./lib/webhook.mjs";

const USAGE = `Work comes down
  down <repo bot> [--work <ticket>] ['<text>']            the chief hands out work
  across <repo bot> --from <you> '<text>'                 news that a repo bot has to act on now

Little goes up
  up <${UP.join("|")}> --from <you> '<one line>'  to the chief, if you can't go on alone, or were asked

The rest is written
  log <event> --from <you> [--work <ticket>] '<one line>' what happened. It wakes nobody
                                                          events: ${EVENTS.join(", ")}
  sweep [--all]                                           what stopped, from the log and the tickets. Costs no tokens
  read <repo bot> [--work <ticket>]                       what it last said, and whether it is still working

To work, and to look after all this
  pstack [<playbook> | verify]                            how to work: yourself, a builder, a verifier
  check                                                   is everything in place?
  open                                                    start the coding app, as a click on its icon would
  sync                                                    share what you edited by hand with the other computers
  init <company folder>                                   put this script there, or bring an older copy up to date
  install-pstack                                          with the person's yes: download it, changing no tool's settings
  update-pstack                                           with the person's yes: bring that copy up to date, and see what changed

Options
  --work <name>       a ticket's number, or a short name for work that has no ticket
  --file <path>       take the text from a file: long text, or text with quotes or an apostrophe
  --wait <seconds>    down, across: wait for the answer and print it, at most 600
  --now               down, across: reach a bot in the middle of its turn, where the tool can
  --tools <a+b>       check, open: a pair of tools, before there is a company. Such as openbot+orca, grok-bot+claude-code
  --limit <n>         read: how many of its last messages
  --gate              sweep: end with {"wakeAgent": true or false}, for a routine that a script can stop
  --json              check: for another program
  --version           which copy of the bridge this is`;

const version = () => JSON.parse(readText(join(BRIDGE, "package.json"))).version;

function textOf(words, file, { canPoint = false } = {}) {
  if (!file) return words.join(" ").trim();
  if (!isFile(file)) throw new Stop(`There is no file ${file}.`, "", 2);
  const text = readText(file).trim();
  if (text.length <= LONG) return text;
  if (!canPoint) throw new Stop(`${file} is too long for one message (${text.length} characters).`, "Put it where the other side can open it, and send the link.", 2);
  return `Read ${forward(resolve(file))}`;
}

const SENT_LINE = 160; // characters: the message itself is where it was sent

const workNamed = (company, name) => (name === "general" ? null : findWork(company, name));

// ---------------------------------------------------------------- down, and across

/** One way into a repo bot, whatever it runs on: its standing chat, its session for that work, or the chief's own hands. */
async function sendTo(company, tool, repo, { text, work, flags }) {
  if (flags.now && !tool.hasStandingBots) throw new Stop(`${tool.name} can't be reached in the middle of a turn. Without --now, the message waits for its end.`, "", 2);
  const { computer, folder } = company ? reach(company) : { computer: "" };
  if (tool.startedByChief || (computer && !tool.hasStandingBots)) {
    console.log(`The bridge can't start a session of ${tool.name} from here. Give it this, with a tool of your own:\n\n${text}`);
    return null;
  }
  if (tool.hasStandingBots) return tool.send({ company, bot: repo.bot, text, now: flags.now });

  const log = readLog();
  const open = sessionsOf(repo.bot).map(({ session }) => session.work).filter((name) => name && !["done", "dropped"].includes(stateOf(findWork(company, name), log)));
  if (!work && flags.work !== "general" && open.length) {
    throw new Stop(`${repo.bot} has a session for each piece of work: ${open.join(", ")}. Which one is this for?`, `Add --work ${open[0]}, or --work general if it is about none of them.`, 2);
  }
  const sent = await deliver({ tool, repo, work: work?.id, intro: introduction(company, repo), text });
  return { ...sent, folder, answer: async (seconds) => (await answerTo({ folder: sent.folder, message: sent.message }, seconds))?.text };
}

async function report(sent, bot, flags) {
  if (!sent) return;
  const how = { queued: ", behind the turn it is on", slow: ", and it hasn't said anything yet" }[sent.state] || "";
  console.log(`Sent to ${bot}${how}. Taken is not answered.`);
  if (!flags.wait) return;
  const seconds = Math.min(600, Math.max(1, Number(flags.wait) || 120));
  console.log(`\n${(await sent.answer(seconds)) || `${bot} is still working after ${seconds} seconds. Later: ${CALL} read ${bot}`}`);
}

async function down([name, ...words], flags, company, tools) {
  const repo = repoBot(company, name);
  pull(company);
  const work = workNamed(company, flags.work);
  const text = textOf(words, flags.file, { canPoint: !reach(company).computer });
  if (!text && !work?.path) throw new Stop("Nothing to send: name a ticket that has a file, or give a text.", "", 2);

  // The kind of work decides how it is done, so a ticket that doesn't say it stops here, while the chief still has it in hand.
  const names = work?.path ? playbookNames() : [];
  const playbook = names.length ? lineWith(work.body, names) : "";
  if (names.length && !playbook) {
    throw new Stop(`Ticket ${work.id} doesn't name its pstack playbook.`, `Add the line to ${forward(work.path)}, such as "Playbook: bug-fix". There are: ${names.join(", ")}.`, 2);
  }
  const why = `${company.chief.bot} > ${repo.bot}: ${work?.id || "a message"}`;
  if (reach(company).computer) push(company, why); // the other computer can only read a ticket that was sent out
  const message = workMessage(company, repo, { work, text, playbook, tool: tools.code, isWaiting: Boolean(flags.wait) });
  const sent = await sendTo(company, tools.code, repo, { text: message, work, flags });
  const { trouble } = keep(company, () => ({ from: company.chief.bot, to: repo.bot, work, event: "sent", text: shorten(oneLine(text || work.title), SENT_LINE) }), why);
  await report(sent, repo.bot, flags);
  if (trouble) throw notShared(trouble);
}

async function across([name, ...words], flags, company, tools) {
  const text = textOf(words, flags.file, { canPoint: !company || !reach(company).computer });
  if (!text) throw new Stop("Nothing to send: give a text, or a file with --file.", "", 2);
  // Before there is a company, whoever sets it up may have to ask a bot that is already there.
  const isOutsider = tools.code.hasStandingBots && !company?.repos.some(({ bot }) => bot.toLowerCase() === name?.toLowerCase());
  if (isOutsider) {
    if (!name || !flags.from) throw new Stop("Say which bot, and who is asking: across <bot> --from <your name> '<text>'.", "", 2);
    return report(await sendTo(company, tools.code, { bot: name }, { text: newsMessage(flags.from, text), flags }), name, flags);
  }
  const repo = repoBot(company, name);
  const from = someone(company, flags.from);
  pull(company);
  const work = workNamed(company, flags.work);
  const sent = await sendTo(company, tools.code, repo, { text: newsMessage(from, text), work, flags });
  const { trouble } = keep(company, () => ({ from, to: repo.bot, work, event: "sent", text: shorten(oneLine(text), SENT_LINE) }), `${from} > ${repo.bot}`);
  await report(sent, repo.bot, flags);
  // The other repo builds on what it was told, and can't see that a contract moved after that.
  const parts = work ? partsOf(company, work) : [];
  if (parts.includes(from) && parts.includes(repo.bot)) console.log(`If any of that changes, tell ${repo.bot} again. That needs nobody's yes.`);
  if (trouble) throw notShared(trouble);
}

// ---------------------------------------------------------------- up

async function up([event, ...words], flags, company, tools) {
  const { chief, person = "the person" } = needCompany(company);
  const from = someone(company, flags.from || tools.code.nameHere?.());
  if (EVENTS.includes(event) && event !== "stuck") {
    throw new Stop(
      `${event === "ready" ? "What is ready" : "News"} doesn't pass through ${chief.bot}.`,
      `It goes in the log: ${CALL} log ${event} --from ${from}${flags.work ? ` --work ${flags.work}` : ""} '<one line, with the link>'${event === "ready" ? `\nThen straight to ${person}, where you work.` : ""}`,
      2,
    );
  }
  if (!UP.includes(event)) throw new Stop(`Start with what it is: ${UP.join(", ")}.`, "", 2);
  if (!company.repos.some(({ bot }) => bot === from)) {
    throw new Stop(`This is the way up for the repo bots, and ${from} isn't one.`, `Write to ${chief.bot} in ${tools.bots.name}.`, 2);
  }
  const text = textOf(words, flags.file);
  if (!text) throw new Stop("Say it in one line: what stops you, what the chief has to decide, or the answer.", "", 2);
  // Written first: whatever happens to the message, the chief's sweep finds an open question in the log.
  let work;
  const { trouble } = keep(company, () => ({ from, to: chief.bot, work: (work = workNamed(company, flags.work)), event, text }), `${from} > ${chief.bot}: ${event}`);
  const question = { from, event, work, text };

  if (company.wake === "log") {
    if (trouble) throw notShared(trouble);
    return console.log(`It is in the log, where ${chief.bot} looks. Go on with what doesn't depend on it, then end your turn: the answer comes to you here.`);
  }
  const message = questionMessage(company, question);
  // The same message within a day has the same id, so a second try isn't delivered twice.
  const id = `ringroad-${createHash("sha256").update(`${chief.bot}\n${message}`).digest("hex").slice(0, 32)}`;
  try {
    if (company.wake === "webhook") await callWebhook(company, tools.bots, { message, id, data: { from, event, work: work?.id || null, text } });
    else if (tools.bots.wake) await tools.bots.wake(company, { message, id });
    else throw new Stop(`The bridge knows no way into ${tools.bots.name} from this computer.`, '"wake" in team.json can be webhook or log.');
  } catch (error) {
    const where = trouble ? `It is in the log on this computer only, because ${trouble.message}` : `It is in the log, so ${chief.bot} finds it at its next look.`;
    error.wayOut = `${error.wayOut || ""}\n${where} End your turn with this line too, where ${person} sees it:\n${questionLine(question)}`.trim();
    throw error;
  }
  console.log(`${chief.bot} has it. Nothing to wait for: if there is an answer, it comes to you here.`);
  if (trouble) throw notShared(trouble);
}

// ---------------------------------------------------------------- the log, and looking

function log([event, ...words], flags, company, tools) {
  needCompany(company);
  if (!EVENTS.includes(event)) throw new Stop(`Start with what happened: ${EVENTS.join(", ")}.`, QUESTIONS.includes(event) ? `To ask ${company.chief.bot}: ${CALL} up ${event} …` : "", 2);
  const from = someone(company, flags.from || tools.code.nameHere?.());
  const text = textOf(words, flags.file);
  if (!text) throw new Stop("Say it in one line, with the link.", "", 2);
  if (text.length > LOG_LINE) throw new Stop(`One line, up to ${LOG_LINE} characters. This one has ${text.length}.`, "The details stay in the pull request or the ticket: give the link.", 2);
  let work;
  const { moved, trouble } = keep(company, () => ({ from, work: (work = workNamed(company, flags.work)), event, text }), `${from}: ${event}${flags.work ? ` ${flags.work}` : ""}`);
  if (trouble) throw notShared(trouble);
  console.log(`In the log. Nobody was woken.${moved ? ` The ticket says ${moved} now.` : ""}`);
  if (["merged", "done"].includes(event) && work?.path) passOn(company, work, from, event);
  // This bot knows best what just changed, and whoever reads the sheet next believes it.
  if (event === "done" && company.repos.some(({ bot }) => bot === from)) console.log(`Is everything that ${company.chief.folder}/area.md says about your repo still true? Correct it there.`);
}

/** One repo of a ticket for two is in, or live. The other bot hears it from this one, and nobody else will tell it. */
function passOn(company, work, from, event) {
  const isLive = event === "done";
  const parts = partsOf(company, work);
  const left = partsLeft(company, work).filter((bot) => bot !== from);
  if (!parts.includes(from) || !left.length) return;
  console.log(`It is for ${left.join(" and ")} too. ${isLive ? "The ticket closes with the last part." : "Log done when your own part is seen live: the ticket closes with the last one."}`);
  const next = parts.slice(parts.indexOf(from) + 1).find((bot) => left.includes(bot));
  const own = readLog().filter((line) => line.work === work.id && line.from === from);
  // What was said before the pull request was ready is not the news that it is live.
  const proven = own.findLastIndex((line) => ["ready", "merged"].includes(line.event));
  const wasTold = (isLive ? own.slice(proven) : own).some((line) => line.to === next);
  if (!next || wasTold) return;
  const news = isLive
    ? `Nobody has told ${next} that your part is live, and it may go out from now on. Tell it, with what you saw`
    : `Now it is the turn of ${next}, which waits for your word. That needs nobody's yes. Tell it what is there to build on, and what it has to know`;
  console.log(`${news}:\n${CALL} across ${next} --from ${from} --work ${work.id} '<text>'`);
}

function read([name], flags, company, tools) {
  const limit = Math.min(100, Math.max(1, Number(flags.limit) || 10));
  if (tools.code.read) {
    const bot = company?.repos.find((repo) => repo.bot.toLowerCase() === name?.toLowerCase())?.bot || name;
    if (!bot) throw new Stop("Which bot?", "", 2);
    return tools.code.read({ company, bot, limit });
  }
  const { bot } = repoBot(company, name);
  if (tools.code.startedByChief || reach(company).computer) throw new Stop(`The bridge can't see the sessions of ${tools.code.name} from here.`, "The chief looks with the tool it started them with. What they wrote down is in the log.");
  const all = sessionsOf(bot, flags.work);
  if (!all.length) return console.log(`${bot} has had no session on this computer${flags.work ? ` for ${flags.work}` : ""}.`);
  for (const { folder, session, busy, waiting } of all.slice(0, flags.work ? 1 : limit)) {
    const last = readSession(folder).turns.at(-1);
    const state = busy ? `working since ${last?.at?.slice(0, 16).replace("T", " ")} UTC` : last?.ok === false ? "stopped with an error" : "between turns";
    console.log(`${bot}, ${session.work || "general"}: ${state}${waiting > 1 ? `, ${waiting - 1} more waiting` : ""}.${session.id ? ` To open it: ${tools.code.toOpen(session)}` : ""}`);
    if (last?.text) console.log(`${last.text.trim()}\n`);
  }
}

// ---------------------------------------------------------------- how to work

/** A builder and a verifier start with nothing but their spec, so what everyone at the company knows goes along. */
function pstack([what], flags, company) {
  const known = company && what ? everyoneKnows() : [];
  console.log(pstackLines(what));
  if (known.length) console.log(`What everyone at ${company.company} knows, which holds for this work too:\n${known.map((line) => `- ${line}`).join("\n")}`);
}

// ---------------------------------------------------------------- the bridge itself

const CODE = ["bridge.mjs", "package.json", "pstack.md", "lib", "tools"];

/** The same folder can have two names, through a link or in another case. */
const real = (path) => forward(existsSync(path) ? realpathSync.native(path) : path).toLowerCase();

/** Puts this copy's code in a company folder. What the company wrote stays: team.json, the log, what the sweep already told. */
function init([target]) {
  if (!target) throw new Stop("Where? Give the company folder: init <folder>.", "", 2);
  const folder = resolve(target);
  const bridge = join(folder, "bridge");
  if (real(bridge) === real(BRIDGE)) throw new Stop("This is that copy.", "To bring it up to date, run init from the skill's scripts/bridge.", 2);
  mkdirSync(bridge, { recursive: true });
  for (const name of CODE) {
    rmSync(join(bridge, name), { recursive: true, force: true });
    cpSync(join(BRIDGE, name), join(bridge, name), { recursive: true });
  }
  const done = [`${forward(bridge)}: the script, version ${version()}`];
  const write = (name, text, why) => {
    if (existsSync(join(folder, name))) return;
    writeFileSync(join(folder, name), text);
    done.push(`${name}: ${why}`);
  };
  write(".gitignore", "bridge/state/\n", "what belongs to one computer only");
  write(".gitattributes", "log.md merge=union\n", "so that the log merges by itself, if two computers ever share this folder");
  const playbook = join(dirname(dirname(BRIDGE)), "references", "playbook.md");
  if (isFile(playbook)) {
    if (!isFile(join(folder, "playbook.md"))) write("playbook.md", readText(playbook), "how the bots work together");
    else if (readText(join(folder, "playbook.md")) !== readText(playbook)) done.push("playbook.md: left as it is, because it differs from the skill's. Look at the difference");
  }
  console.log(`In place:\n  ${done.join("\n  ")}${isFile(join(folder, "team.json")) ? "" : "\nNext: team.json, in that folder. The skill's references/bridge.md has it."}`);
}

async function open(words, flags, company, tools) {
  if (!tools.code.open) throw new Stop(`${tools.code.name} needs no app open. The bridge starts its sessions by itself.`, "", 2);
  await tools.code.open(company, Number(flags.wait) || 60);
}

function sync(words, flags, company) {
  if (needCompany(company).sync !== "git") return console.log("This folder is on one computer only, so there is nothing to share.");
  pull(company);
  push(company, "Edited by hand");
  console.log("This folder and its copies say the same.");
}

// ---------------------------------------------------------------- start

const COMMANDS = {
  down,
  across,
  up,
  log,
  read,
  open,
  sync,
  init,
  sweep(words, flags, company) {
    pull(needCompany(company));
    sweep(company, flags);
  },
  check: (words, flags, company, tools) => check(tools, company, flags),
  pstack,
  "install-pstack": () => console.log(installPstack()),
  "update-pstack": () => console.log(updatePstack()),
};

async function main() {
  let given;
  try {
    given = parseArgs({
      allowPositionals: true,
      options: {
        all: { type: "boolean" },
        file: { type: "string" },
        from: { type: "string" },
        gate: { type: "boolean" },
        help: { type: "boolean", short: "h" },
        json: { type: "boolean" },
        limit: { type: "string" },
        now: { type: "boolean" },
        tools: { type: "string" },
        version: { type: "boolean" },
        wait: { type: "string" },
        work: { type: "string" },
      },
    });
  } catch (error) {
    throw new Stop(error.message, "A text that starts with a dash goes in a file: --file <path>.", 2);
  }
  const { values: flags, positionals: [name, ...words] } = given;
  if (flags.version) return console.log(version());
  const company = loadCompany();
  if (!name || flags.help) {
    if (company) console.log(`${company.company}: ${company.chief.bot} leads, and ${company.repos.map(({ bot }) => bot).join(", ") || "nobody yet"} own the repos. ${forward(FOLDER)}\n`);
    return console.log(USAGE);
  }
  if (!Object.hasOwn(COMMANDS, name)) throw new Stop(`There is no command ${name}.`, `There are: ${Object.keys(COMMANDS).join(", ")}. ${CALL} shows what each does.`, 2);
  await COMMANDS[name](words, flags, company, await toolsOf(company || parsePair(flags.tools)));
}

main().catch((error) => {
  console.error(error instanceof Stop ? error.message : `The bridge failed: ${error.stack}`);
  if (error.wayOut) console.error(error.wayOut);
  process.exitCode = error.exitCode || 1;
});
