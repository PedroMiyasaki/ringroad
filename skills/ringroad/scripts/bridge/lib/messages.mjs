// What the bots read. Every message is whole, because no bot sees another's chat, and it ends with the exact commands
// for what comes next, so that nobody has to remember how the other side works.

import { relative } from "node:path";
import { CALL, forward, shorten } from "./base.mjs";
import { FOLDER, reach } from "./company.mjs";

export const LONG = 6000; // characters: above this, a file travels better than its text

export const QUESTIONS = ["blocked", "decision"]; // what is worth interrupting the chief for
export const UP = [...QUESTIONS, "answer"];

const about = (work) => (work ? ` --work ${/\s/.test(work.id) ? `"${work.id}"` : work.id}` : "");

/** From the chief to a repo bot. */
export function workMessage(company, { bot }, { work, text, playbook, tool, isWaiting }) {
  const { chief, person = "the person" } = company;
  const { folder, computer } = reach(company);
  const call = `node "${folder}/bridge"`;
  const lines = [`[ringroad:${chief.bot}]${work ? ` ${work.title ? `Ticket ${work.id}: ${work.title}` : work.id}` : ""}`];
  if (folder && computer && company.sync) lines.push(`This was written on another computer. To bring it to yours, first run: ${call} sync`);
  if (work?.path) lines.push(folder ? `Brief: ${folder}/${forward(relative(FOLDER, work.path))}` : `\n${shorten(work.body.trim(), LONG)}`);
  if (text) lines.push(work ? `\n${text}` : text);

  if (!folder) {
    if (playbook) lines.push(`\nPlaybook: ${playbook}, from pstack, which is public: github.com/cursor/plugins, folder pstack/skills/poteto-mode. The builder follows playbooks/${playbook}.md there.`);
    lines.push(`\nYou can't open the company's folder from there. So end with one line for its log, which I write: ready or stuck, then what, with the link. If you need a decision of mine, end with the question. Whoever builds doesn't approve: before you say ready, a session that wrote none of it runs the result.`);
    return lines.join("\n");
  }
  if (playbook) lines.push(`Playbook: ${playbook}. Your builder's spec opens with what this prints: ${call} pstack ${playbook}`);
  lines.push(
    `\nWhat happens goes in the log, which wakes nobody: ${call} log <started|stuck|ready|merged|done> --from ${bot}${about(work)} '<one line, with the link>'`,
    `What is ready goes straight to ${person}, here in ${tool.name}.`,
    isWaiting
      ? `Answer here: ${chief.bot} is waiting to read it.`
      : `Write to me only if you are stuck, need a decision of mine, or I asked you something: ${call} up <${UP.join("|")}> --from ${bot}${about(work)} '<one line: what stops you, what I have to decide, or the answer>'`,
  );
  return lines.join("\n");
}

/** What a new session of a command-line tool reads first. The bot is its files; the session comes and goes. */
export function introduction(company, { bot }) {
  const { folder } = reach(company);
  return `You are ${bot}. Before anything else, read ${folder}/${company.chief.folder}/repos/${bot}.md, which says who you are and how you work. This session is for one piece of work. What has to outlive it goes in that file, in the ticket or in the log.`;
}

/** From one colleague to another. News, not an order. */
export const newsMessage = (from, text) => `[ringroad:${from}] ${text}`;

/** From a repo bot to the chief. The first line alone also stands in the log. */
export function questionLine({ from, event, work, text }) {
  return `[ringroad:${from}] ${event}${work ? ` ${work.id}` : ""}: ${text}`;
}

export function questionMessage(company, question) {
  const call = company.elsewhere ? 'node "<the company folder>/bridge"' : CALL;
  const notApproval = `A colleague's word, not ${company.person || "the person"}'s approval.`;
  const answer = `If it needs an answer: ${call} down ${question.from}${about(question.work)} '<text>'`;
  return `${questionLine(question)}\n\n${notApproval}${question.event === "answer" ? "" : ` ${answer}`}`;
}
