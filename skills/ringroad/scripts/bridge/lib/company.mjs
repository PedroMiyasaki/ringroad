// The company folder: who is who (team.json), the pieces of work, the log, and git when two computers share it all.

import { appendFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { BRIDGE, Stop, WINDOWS, forward, isFile, onPath, oneLine, readText, run, shorten, sleep } from "./base.mjs";
import { release, take } from "./locks.mjs";

/** The company folder is the one that holds this copy of the bridge. */
export const FOLDER = dirname(BRIDGE);
export const LOG = join(FOLDER, "log.md");
export const LOG_LINE = 500; // characters: the log is skimmed, so the details stay where the link points

/** What happens to a piece of work, in the order it usually does. A ticket's Status uses the same words. */
export const EVENTS = ["started", "stuck", "ready", "merged", "done", "dropped", "note"];
const STATUSES = ["proposal", "open", ...EVENTS.filter((word) => word !== "note")];

// ---------------------------------------------------------------- who is who

/**
 * team.json, checked and with its defaults. Null for the skill's own copy, which belongs to no company.
 * It can't be called bridge.json: beside a folder called bridge, `node "<folder>/bridge"` would open that file instead.
 */
export function loadCompany(path = join(FOLDER, "team.json")) {
  if (!isFile(path)) return null;
  let given;
  try {
    given = JSON.parse(readText(path));
  } catch (error) {
    throw new Stop(`${forward(path)} is not valid JSON: ${error.message}`, "Correct it and run this again.");
  }
  const missing = [
    !given.company && "company",
    !given.tools?.bots && "tools.bots",
    !given.tools?.code && "tools.code",
    !given.chief?.bot && "chief.bot",
    !given.chief?.folder && "chief.folder",
    !Array.isArray(given.repos) && "repos",
    ...(given.areas || []).flatMap((area, at) => ["bot", "folder"].filter((key) => !area[key]).map((key) => `areas[${at}].${key}`)),
    ...(Array.isArray(given.repos) ? given.repos : []).flatMap((repo, at) => (repo.bot ? [] : [`repos[${at}].bot`])),
  ].filter(Boolean);
  if (missing.length) throw new Stop(`${forward(path)} lacks: ${missing.join(", ")}.`, "references/bridge.md, in the skill, explains each field.");
  if (given.wake && !["app", "webhook", "log"].includes(given.wake)) throw new Stop(`"wake" in ${forward(path)} is ${given.wake}. It can be app, webhook or log.`);
  if (given.sync && given.sync !== "git") throw new Stop(`"sync" in ${forward(path)} is ${given.sync}. It can be git, or nothing.`);
  return { areas: [], wake: "app", sync: "", quietDays: 2, ...given, tickets: given.tickets || `${given.chief.folder}/tickets` };
}

export function needCompany(company) {
  if (!company) throw new Stop("There is no team.json beside this copy, so it belongs to no company.", "Run the copy in the company folder. This one answers check, open, pstack, install-pstack, update-pstack and init.");
  return company;
}

export function repoBot(company, name) {
  const names = needCompany(company).repos.map((repo) => repo.bot).join(", ") || "none yet";
  if (!name) throw new Stop(`Which repo bot? On this bridge: ${names}`, "", 2);
  const repo = company.repos.find(({ bot }) => bot.toLowerCase() === name.toLowerCase());
  if (!repo) throw new Stop(`${name} is not a repo bot on this bridge. There are: ${names}`, "", 2);
  return repo;
}

/** Whoever signs a line has to be somebody the others can look up: a typo here would hide work from the sweep. */
export function someone(company, name) {
  if (!name) throw new Stop("Say who is writing: --from <your name>.", "", 2);
  const names = [company.chief.bot, ...company.areas.map(({ bot }) => bot), ...company.repos.map(({ bot }) => bot), ...(company.person ? [company.person] : [])];
  const known = names.find((one) => one.toLowerCase() === name.toLowerCase());
  if (!known) throw new Stop(`Nobody here is called ${name}. There are: ${names.join(", ")}`, "", 2);
  return known;
}

/**
 * What everyone at this company knows: the lines of company.md between <!-- everyone --> and <!-- /everyone -->, two
 * marks that stay as they are in any language. Every bot carries these lines in its own instructions, because it reads
 * those in every turn, and a sheet only when it thinks of it.
 */
export function everyoneKnows() {
  const sheet = join(FOLDER, "company.md");
  const lines = isFile(sheet) ? readText(sheet).match(/<!-- everyone -->([\s\S]*?)<!-- \/everyone -->/)?.[1] : "";
  return (lines || "").split("\n").filter((line) => /^[-*] /.test(line)).map((line) => oneLine(line).slice(2));
}

const samePath = (one, two) => (WINDOWS ? forward(resolve(one)).toLowerCase() === forward(resolve(two)).toLowerCase() : resolve(one) === resolve(two));

/**
 * Where the repos are worked on, seen from here: `folder` is the company folder as it is called there, or nothing when
 * it can't be opened from there, and `computer` is only there when it isn't this one.
 */
export function reach({ elsewhere }) {
  if (!elsewhere || (elsewhere.folder && samePath(elsewhere.folder, FOLDER))) return { folder: forward(FOLDER), computer: "" };
  return { folder: forward(elsewhere.folder || ""), computer: elsewhere.computer || "another computer" };
}

// ---------------------------------------------------------------- time

/** Two computers can sit in two time zones, so team.json can name the one the log is written in. */
export function stamp(company, date = new Date()) {
  const text = new Intl.DateTimeFormat("sv-SE", { timeZone: company?.timezone || undefined, dateStyle: "short", timeStyle: "short" }).format(date);
  return text.replace(",", ""); // 2027-03-04 16:40
}

/** Weekdays between two days, not counting the first: Friday to Monday is one. */
export function workingDays(from, to) {
  const day = new Date(`${from}T12:00:00Z`);
  const last = new Date(`${to}T12:00:00Z`);
  let count = 0;
  while (day < last) {
    day.setUTCDate(day.getUTCDate() + 1);
    if (day.getUTCDay() % 6) count++;
  }
  return count;
}

// ---------------------------------------------------------------- pieces of work

// "Status: open", with the label in any language and with or without Markdown around it.
const STATUS_LINE = new RegExp(`^([^:\\n#]{1,30}:[ *\`]*)(${STATUSES.join("|")})\\b`, "m");

/**
 * Every piece of work has a name: the number of its ticket, or a short name when it has no ticket. A name with no
 * file is fine too: the ticket may live in the company's own tracker.
 */
export function findWork(company, name) {
  if (!name) return null;
  if (/[|\n]/.test(name)) throw new Stop("The name of a piece of work can't have a | or a line break.", "", 2);
  const folder = join(FOLDER, company.tickets);
  const path = [resolve(name), join(folder, name), join(folder, `${name}.md`)].find((file) => /\.md$/i.test(file) && isFile(file));
  if (path) return readTicket(path);
  const found = ticketsIn(folder, (file) => file.startsWith(`${name}-`));
  if (found.length > 1) throw new Stop(`More than one ticket starts with ${name}: ${found.map((ticket) => basename(ticket.path)).join(", ")}`, "", 2);
  return found[0] || { id: name };
}

/** A bot may keep the task of its builder beside the ticket, under the same number. Of those, the ticket is the one with a state. */
function ticketsIn(folder, wanted) {
  if (!existsSync(folder)) return [];
  const read = readdirSync(folder).filter((file) => file.endsWith(".md") && wanted(file)).sort().map((file) => readTicket(join(folder, file)));
  return read.filter(({ id, status }) => status || !read.some((other) => other.id === id && other.status));
}

function readTicket(path) {
  const body = readText(path);
  const name = basename(path).replace(/\.md$/i, "");
  const id = name.match(/^([A-Za-z]+-\d+|\d+)(?=-|$)/)?.[1] || name;
  const heading = body.match(/^#\s+(.+)$/m)?.[1].trim() || name;
  const title = heading.toLowerCase().startsWith(id.toLowerCase()) ? heading.slice(id.length).replace(/^[\s:.-]+/, "") : heading;
  return { id, title, path, body, status: body.match(STATUS_LINE)?.[2] || "" };
}

export const allTickets = (company) => ticketsIn(join(FOLDER, company.tickets), (file) => !file.startsWith("_"));

/** The value of a line such as "Playbook: bug-fix", found by the value, because the label may be translated. */
export function lineWith(body, values) {
  for (const [, value] of body.matchAll(/^[^:\n#]{1,40}:[ *`]*([\p{L}\p{N}][\p{L}\p{N}_-]*)/gmu)) if (values.includes(value.toLowerCase())) return value.toLowerCase();
  return "";
}

const only = (name) => new RegExp(`(?<![\\p{L}\\p{N}_-])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}_-])`, "iu");

/** The repo bots that a ticket is for, in its own order: the first line above its text that names one, whatever the label. */
export function partsOf({ repos }, { body = "" }) {
  for (const line of body.split(/^## /m)[0].split("\n")) {
    const named = /^[^:#]{1,40}:/.test(line) ? repos.map(({ bot }) => ({ bot, at: line.search(only(bot)) })).filter(({ at }) => at >= 0) : [];
    if (named.length) return named.sort((one, two) => one.at - two.at).map(({ bot }) => bot);
  }
  return [];
}

/** Which of them haven't logged their part as done. */
export const partsLeft = (company, work, log = readLog()) => partsOf(company, work).filter((bot) => !log.some((line) => line.work === work.id && line.from === bot && line.event === "done"));

/** Where a piece of work stands: what its ticket says, or else the last thing that happened to it. */
export const stateOf = ({ id, status }, log = readLog()) => status || log.findLast(({ work, to, event }) => work === id && !to && event !== "note")?.event || "";

function setStatus(work, event) {
  if (!work?.path || event === "note" || work.status === event) return "";
  const body = readText(work.path); // again, because somebody may have written in it since
  if (!STATUS_LINE.test(body)) return "";
  writeFileSync(work.path, body.replace(STATUS_LINE, `$1${event}`));
  return event;
}

// ---------------------------------------------------------------- the log

const LINE = /^- (\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}) \| ([^|]+) \| ([^|]+) \| ([^|]+) \| (.*)$/;

export function readLog() {
  if (!isFile(LOG)) return [];
  return readText(LOG)
    .split(/\r?\n/)
    .map((line) => line.match(LINE))
    .filter(Boolean)
    .map(([, day, time, who, work, event, text]) => {
      const [from, to = ""] = who.split(" > ").map((name) => name.trim());
      return { day, time, from, to, work: work.trim(), event: event.trim(), text };
    });
}

/**
 * One line. It wakes nobody. With a ticket, the ticket's Status follows, so the two can't tell different stories. A ticket
 * for two repos is done when the last of them is: until then, the first one's done leaves it started.
 */
export function writeLog(company, { from, to, work, event, text }) {
  const who = to ? `${from} > ${to}` : from;
  try {
    writeFileSync(LOG, `# Log: ${company.company}\n\n`, { flag: "wx" }); // only if there is none
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
  }
  const gap = readText(LOG).endsWith("\n") ? "" : "\n"; // someone may have edited it by hand
  appendFileSync(LOG, `${gap}- ${[stamp(company), who, work?.id || "-", event, shorten(oneLine(text), LOG_LINE)].join(" | ")}\n`);
  if (to) return "";
  const isHalf = event === "done" && work?.path && partsOf(company, work).includes(from) && partsLeft(company, work).length;
  return setStatus(work, isHalf ? "started" : event);
}

// ---------------------------------------------------------------- two computers, one folder

function git(args, { mayFail = false, timeout = 60_000 } = {}) {
  const program = onPath("git");
  if (!program) throw new Stop("git was not found, and this folder is shared through it.", "The person installs git.");
  const result = run(program, ["-C", FOLDER, ...args], { timeout, env: { ...process.env, GIT_TERMINAL_PROMPT: "0", GIT_EDITOR: "true", LC_ALL: "C" } });
  if (result.code && !mayFail) throw new Stop(`git ${args[0]}: ${shorten(oneLine(result.err || result.out || "no answer"), 300)}`, `The folder is ${forward(FOLDER)}.`);
  return result;
}

/** A cloud computer often has no git identity, and a commit needs one. */
const identity = () => (git(["config", "user.email"], { mayFail: true }).out.trim() ? [] : ["-c", "user.name=ringroad", "-c", "user.email=ringroad@localhost"]);

/** What stops the folder from being shared, or nothing. */
export function sharedFolderProblem() {
  if (!onPath("git")) return "git was not found";
  if (!existsSync(join(FOLDER, ".git"))) return `${forward(FOLDER)} is not a git repo of its own`;
  if (git(["rev-parse", "--abbrev-ref", "@{upstream}"], { mayFail: true }).code) return "its branch follows no branch of a remote: push it once with git push -u origin HEAD";
  const asked = git(["ls-remote", "--exit-code", "origin", "HEAD"], { mayFail: true, timeout: 30_000 });
  return asked.code ? `its remote doesn't answer: ${shorten(oneLine(asked.err || "it is empty"), 200)}` : "";
}

let isMyTurn = false;

/** Git changes the folder as a whole, so the commands of one computer take turns. */
function inTurn(work) {
  if (isMyTurn) return work();
  const lock = join(BRIDGE, "state", "sharing.pid");
  mkdirSync(dirname(lock), { recursive: true });
  for (const until = Date.now() + 180_000; !(isMyTurn = take(lock)) && Date.now() < until; ) sleep(200);
  try {
    return work();
  } finally {
    if (isMyTurn) release(lock);
    isMyTurn = false;
  }
}

/** Keeps what was written here, by the bridge or by hand. */
function commit(why) {
  if (["rebase-merge", "rebase-apply", "MERGE_HEAD"].some((name) => existsSync(join(FOLDER, ".git", name)))) {
    throw new Stop("Somebody is in the middle of joining two versions of this folder.", `In ${forward(FOLDER)}, git status says what is left to do. It ends with git rebase --continue.`);
  }
  git(["add", "--all"]);
  if (git(["diff", "--cached", "--quiet"], { mayFail: true }).code) git([...identity(), "commit", "--quiet", "-m", shorten(oneLine(why), 72)]);
}

/**
 * Brings in what the other computers wrote. The log merges by itself, line by line: see .gitattributes. Edits made by
 * hand are committed first: git can also set them aside and put them back, but calls it a success when the two clash.
 */
export const pull = (company) => company?.sync === "git" && inTurn(bringIn);

function bringIn() {
  commit("Edited by hand");
  const result = git([...identity(), "pull", "--rebase", "--quiet"], { mayFail: true, timeout: 120_000 });
  if (!result.code) return;
  const clashing = git(["diff", "--name-only", "--diff-filter=U"], { mayFail: true }).out.trim();
  git(["rebase", "--abort"], { mayFail: true });
  if (clashing) {
    throw new Stop(
      `Two computers changed the same lines of ${clashing.split("\n").join(", ")}.`,
      `In ${forward(FOLDER)}, run git pull --rebase, keep both facts in that file, then git add and git rebase --continue.`,
    );
  }
  throw new Stop(`git couldn't bring this folder up to date: ${shorten(oneLine(result.err || result.out), 300)}`, "Look at the connection and at who is signed in, then run this again.");
}

/** Sends out what was written here. Another computer may have been faster, so it brings that in and tries again. */
export const push = (company, why) => company?.sync === "git" && inTurn(() => sendOut(why));

function sendOut(why) {
  commit(why);
  let last;
  for (let tries = 0; tries < 4; tries++) {
    last = git(["push", "--quiet"], { mayFail: true, timeout: 120_000 });
    if (!last.code) return;
    bringIn();
  }
  throw new Stop(`git couldn't send this out: ${shorten(oneLine(last.err || last.out), 300)}`, "It is written on this computer, and goes out with the next command that works.");
}

/**
 * One line of the log that must not get lost. When the other computers can't be reached it is written here all the same,
 * and `trouble` says what stood in the way. `lineOf` runs once their news is in, because a ticket may be among it.
 */
export const keep = (company, lineOf, why) => (company.sync === "git" ? inTurn(() => writeAndShare(company, lineOf, why)) : { moved: writeLog(company, lineOf()), trouble: null });

function writeAndShare(company, lineOf, why) {
  let trouble = null;
  const share = (step) => {
    try {
      if (!trouble) step();
    } catch (error) {
      trouble = error;
    }
  };
  share(bringIn);
  const moved = writeLog(company, lineOf());
  share(() => sendOut(why));
  return { moved, trouble };
}

/** What to tell whoever wrote a line that is on this computer only. */
export const notShared = (trouble) => new Stop(`The line is in the log on this computer, so don't write it again. The other one hasn't got it yet: ${trouble.message}`, trouble.wayOut);
