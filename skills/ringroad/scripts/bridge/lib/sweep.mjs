// What stopped? Nobody reports progress here, so something has to notice when progress ends. This reads the log and
// the tickets, which costs no tokens, and a bot is needed only when it finds something.

import { mkdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CALL, isFile, readText } from "./base.mjs";
import { allTickets, lineWith, partsLeft, readLog, stamp, stateOf, workingDays } from "./company.mjs";
import { STATE } from "./sessions.mjs";

const TOLD = join(STATE, "told.json"); // what earlier sweeps already brought up
const QUESTIONS = ["blocked", "decision"];
const NAMELESS = "-"; // how the log writes work that has neither a ticket nor a short name

const KINDS = {
  question: "Waiting for the chief",
  stuck: "Stuck",
  waiting: "Handed out, and never started",
  quiet: "Started, and then no news",
  ready: "Ready, and nobody merged it or said yes",
  merged: "Merged, and nobody has seen it working",
  done: "Done, and somebody was waiting for it",
};

const happened = ({ to, event }) => !to && event !== "note";

/** Every piece of work there is a trace of, with its lines of the log. Of the work without a name, each bot has one. */
function piecesOf(log, tickets) {
  const names = new Set([...tickets.map(({ id }) => id), ...log.map(({ work }) => work)].filter((name) => name !== NAMELESS));
  const bots = new Set(log.map(({ from }) => from));
  return [
    ...[...names].map((name) => ({ name, ticket: tickets.find(({ id }) => id === name), lines: log.filter(({ work }) => work === name) })),
    ...[...bots].map((bot) => ({ name: NAMELESS, lines: log.filter((line) => line.work === NAMELESS && line.from === bot && happened(line)) })).filter(({ lines }) => lines.length),
  ];
}

/** Everything that stands still today, oldest first in each kind. Pure: it reads, and changes nothing. */
export function findStopped(company, { log = readLog(), tickets = allTickets(company), today = stamp(company).slice(0, 10) } = {}) {
  const found = [];
  const add = (kind, item) => found.push({ kind, key: `${kind} ${item.work}${item.work === NAMELESS ? ` ${item.who}` : ""} ${item.since}`, ...item });

  // A question to the chief stays open until the chief writes back about it, or its work moves on without an answer.
  log.forEach((line, at) => {
    if (line.to !== company.chief.bot || !QUESTIONS.includes(line.event)) return;
    const isAnswer = (later) => later.from === company.chief.bot && later.to === line.from;
    const isMove = (later) => line.work !== NAMELESS && later.from === line.from && happened(later);
    const settled = log.slice(at + 1).some((later) => later.work === line.work && (isAnswer(later) || isMove(later)));
    if (!settled) add("question", { work: line.work, who: line.from, since: `${line.day} ${line.time}`, text: `${line.event}: ${line.text}` });
  });

  for (const { name, ticket, lines } of piecesOf(log, tickets)) {
    const event = lines.findLast(happened);
    const sent = lines.findLast(({ event }) => event === "sent");
    const last = lines.at(-1);
    const state = stateOf({ id: name, status: ticket?.status }, lines) || (sent ? "open" : "");
    const since = last?.day || new Date(statSync(ticket.path).mtimeMs).toISOString().slice(0, 10);
    const next = ticket && event?.event === "done" ? partsLeft(company, ticket, lines)[0] : ""; // one repo is done, and this one isn't
    const who = next || event?.from || sent?.to || last?.from || "nobody yet";
    const item = { work: name, who, since, text: ticket?.title || last?.text || "" };

    if (state === "done") {
      const area = ticket && company.areas.find(({ bot, folder }) => lineWith(ticket.body, [bot.toLowerCase(), folder.toLowerCase()]));
      if (area) add("done", { ...item, who: area.bot });
    } else if (found.some(({ kind, work, who: asks }) => kind === "question" && work === name && (name !== NAMELESS || asks === who))) {
      continue; // it is in the list already
    } else if (state === "stuck") {
      add("stuck", { ...item, text: event?.text || item.text });
    } else if (workingDays(since, today) < company.quietDays) {
      continue; // too early to call it stopped
    } else if (state === "open") add("waiting", item);
    else if (state === "started") add("quiet", item);
    else if (state === "ready" || state === "merged") add(state, item);
  }
  return found.sort((one, two) => one.since.localeCompare(two.since));
}

const readTold = () => (isFile(TOLD) ? JSON.parse(readText(TOLD)) : {});

/**
 * What is worth waking somebody for now. A thing is brought up once, and again only if it still stands after as many
 * working days as it took the first time. `all` shows everything, and remembers nothing.
 */
export function sweep(company, { all = false, gate = false } = {}) {
  const today = stamp(company).slice(0, 10);
  const told = readTold();
  const standing = findStopped(company, { today });
  const news = all
    ? standing
    : standing.filter(({ kind, key }) => !told[key] || (kind !== "done" && workingDays(told[key], today) >= company.quietDays));

  if (!news.length) console.log("Nothing stopped.");
  for (const [kind, title] of Object.entries(KINDS)) {
    const items = news.filter((item) => item.kind === kind);
    if (!items.length) continue;
    console.log(`\n${title}`);
    for (const { key, work, who, since, text } of items) {
      console.log(`  ${work === NAMELESS ? "no ticket" : work}, ${who}, ${since}${told[key] ? ` (already brought up on ${told[key]})` : ""}: ${text}`);
    }
  }
  if (news.some(({ kind }) => kind === "quiet" || kind === "waiting")) console.log(`\nTo see where a repo bot stands: ${CALL} read <repo bot>`);
  if (!all) {
    // What no longer stands is forgotten, so the file can't grow. What is done stays, or it would come back.
    const kept = Object.fromEntries(Object.entries(told).filter(([key]) => standing.some((item) => item.key === key)));
    mkdirSync(STATE, { recursive: true });
    writeFileSync(TOLD, `${JSON.stringify({ ...kept, ...Object.fromEntries(news.map(({ key }) => [key, today])) }, null, 1)}\n`);
  }
  // The last line that OpenBot's check scripts look for: with false, the routine ends before a model runs.
  if (gate) console.log(JSON.stringify({ wakeAgent: news.length > 0 }));
}
