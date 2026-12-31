// Is everything in place? It looks and changes nothing, and for each thing that is missing it says who does what.

import { existsSync } from "node:fs";
import { join } from "node:path";
import { CALL, forward, isFile, onPath, oneLine, run } from "./base.mjs";
import { FOLDER, everyoneKnows, reach, readLog, sharedFolderProblem } from "./company.mjs";
import { PSTACK_WAY_OUT, findPstack, pstackDay } from "./pstack.mjs";
import { textProblems } from "./texts.mjs";
import { webhookOf } from "./webhook.mjs";

/** What one computer needs. The two tools can be on two computers, and then each is asked only for its own. */
async function computerRows(tools, company) {
  const rows = [];
  const add = (name, state, detail, wayOut = "") => rows.push({ name, state, detail, wayOut });
  const there = company ? reach(company).computer : "";
  const isCodingSide = Boolean(company?.elsewhere) && !there;

  const [major, minor] = process.versions.node.split(".").map(Number);
  const isNew = major > 18 || (major === 18 && minor >= 3);
  add("node", isNew ? "ok" : "missing", process.versions.node, isNew ? "" : "The bridge needs Node 18.3 or later.");
  const pstack = findPstack();
  const day = pstackDay(pstack);
  add("pstack", pstack ? "ok" : "missing", pstack ? `${pstack}${day && `, as of ${day}`}` : "not on this computer", pstack ? "" : `Engineering works with it, so nothing is ready without it. ${PSTACK_WAY_OUT}`);
  const git = onPath("git");
  add("git", git ? "ok" : "missing", git ? oneLine(run(git, ["--version"]).out) : "not found", git ? "" : "The person installs git.");
  if (!there) {
    const gh = onPath("gh");
    add("gh", gh ? "ok" : "weaker", gh ? oneLine(run(gh, ["--version"]).out).replace(/ https?:.*/, "") : "not found", gh ? "" : "It opens pull requests on GitHub. Without it, work ends at a pushed branch.");
  }
  if (isCodingSide) add(tools.bots.name, "elsewhere", "the bots are on the other computer");
  else await tools.bots.checkComputer?.(add);
  if (there && !tools.code.hasStandingBots) add(tools.code.name, "elsewhere", `on ${there}. Run this check there too, from ${reach(company).folder || "its own copy of the skill"}`);
  else await tools.code.checkComputer?.(add, company);
  return rows;
}

const TEXTS_WAY_OUT = "Whoever sets this up corrects it. The skill's assets/templates has the texts, and its references/bridge.md the fields of team.json.";

/** Is there anything that everyone here knows? A bot that lacks some of it says so in its own row. */
function memoryRow(add) {
  const { length } = everyoneKnows();
  if (length) return add("company memory", "ok", `${length} ${length === 1 ? "line" : "lines"} in company.md that every bot carries`);
  add("company memory", "weaker", "company.md has nothing between <!-- everyone --> and <!-- /everyone -->", "The bots know their own place, and not what everyone at this company knows. The person says it, and the skill's assets/templates/company.md shows where it goes.");
}

/** One lead for each area and one folder for each lead: the chief's own area first. */
function areaRows(tools, company, add) {
  const leads = [{ ...company.chief, isChief: true }, ...company.areas];
  for (const lead of leads) {
    const problems = [];
    if (!isFile(join(FOLDER, lead.folder, "area.md"))) problems.push(`${lead.folder}/area.md is not there`);
    const text = tools.bots.instructionsOf(lead, FOLDER);
    if (text) problems.push(...textProblems(text, { engineering: lead.isChief }));
    else if (!company.elsewhere) problems.push(`its instructions can't be checked: ${lead.id ? `the folder of ${tools.bots.name}'s bots was not found` : "team.json has no id for it"}`);
    add(lead.bot, problems.length ? "missing" : "ok", problems.join("; ") || `leads ${lead.folder}: its folder, its sheet and its instructions are there`, problems.length ? TEXTS_WAY_OUT : "");
  }
}

/** Can what comes up reach the chief? */
async function wakeRow(tools, company, add) {
  const { chief } = company;
  if (company.wake === "log") return add(`to ${chief.bot}`, "ok", "nothing wakes it. What it has to answer waits in the log, where its sweep looks");
  if (company.wake === "webhook") {
    const { names, problem, wayOut } = webhookOf(company);
    const isHere = !reach(company).computer; // the address is needed where the repo bots work
    if (!problem) return add(`to ${chief.bot}`, "ok", "its webhook is set here");
    if (!isHere) return add(`to ${chief.bot}`, "elsewhere", `its webhook is needed on the other computer, in ${names.join(" and ")}`);
    return add(`to ${chief.bot}`, "missing", problem, wayOut);
  }
  if (!tools.bots.checkWake) return add(`to ${chief.bot}`, "missing", `"wake" is app, and the bridge knows no such way into ${tools.bots.name}`, 'Set "wake" to webhook or to log, in team.json.');
  await tools.bots.checkWake(company, (name, ...rest) => add(`to ${name}`, ...rest));
}

/** With the command-line tools a repo bot is a file of the company's, and a repo on this computer. */
function repoRows(company, add) {
  if (reach(company).computer) return;
  for (const { bot, path } of company.repos) {
    const file = join(FOLDER, company.chief.folder, "repos", `${bot}.md`);
    const problems = textProblems(file, { engineering: true });
    if (!path) problems.push("team.json has no path for its repo");
    else if (!existsSync(join(path, ".git"))) problems.push(`${forward(path)} is not a git repo`);
    add(bot, problems.length ? "missing" : "ok", problems.join("; ") || `owns ${forward(path)}, and its instructions are there`, problems.length ? TEXTS_WAY_OUT : "");
  }
}

/** Each engineering bot shows once that it works from where it runs, pstack included, with a line of its own in the log. */
function triedRow(company, add) {
  const seen = new Set(readLog().filter(({ to }) => !to).map(({ from }) => from));
  const silent = [company.chief.bot, ...company.repos.map(({ bot }) => bot)].filter((bot) => !seen.has(bot));
  add("tried", silent.length ? "missing" : "ok", silent.length ? `no line in log.md from ${silent.join(", ")}` : "each engineering bot has left its line in the log", silent.length ? "Until it says there that pstack opened for it, nobody knows. The skill's bridge.md, Proving it, has the message to send." : "");
}

async function companyRows(tools, company) {
  const rows = [];
  const add = (name, state, detail, wayOut = "") => rows.push({ name, state, detail, wayOut });
  memoryRow(add);
  areaRows(tools, company, add);
  await wakeRow(tools, company, add);
  if (tools.code.checkBots) await tools.code.checkBots(company, add);
  else if (!tools.code.startedByChief) repoRows(company, add);
  triedRow(company, add);
  if (company.sync) {
    const problem = sharedFolderProblem(company);
    add("shared folder", problem ? "missing" : "ok", problem || "goes out and comes in through git", problem ? "The skill's references/two-computers.md has the steps." : "");
  }
  return rows;
}

export async function check(tools, company, { json }) {
  const computer = await computerRows(tools, company);
  const own = company ? await companyRows(tools, company) : [];
  const isReady = ![...computer, ...own].some(({ state }) => state === "missing");
  if (!isReady) process.exitCode = 1;
  if (json) return console.log(JSON.stringify({ ok: isReady, company: company?.company || null, computer, rows: own }, null, 2));

  for (const [title, rows] of [["This computer", computer], [company?.company, own]]) {
    if (!rows.length) continue;
    console.log(`\n${title}`);
    for (const { name, state, detail, wayOut } of rows) {
      console.log(`  ${(state === "missing" ? "MISSING" : state).padEnd(10)}${name.padEnd(24)}${detail}`);
      if (wayOut) console.log(`${" ".repeat(36)}${wayOut}`);
    }
  }
  if (!isReady) return console.log("\nSomething is missing: see MISSING, and what stands under it.");
  console.log(company ? "\nEverything is in place." : `\nThis computer is ready. The next step is a company: ${CALL} init <company folder>`);
}
