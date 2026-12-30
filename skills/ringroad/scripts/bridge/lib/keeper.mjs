// Runs the turns of one coding session, one after the other, and goes away when its inbox is empty.
// sessions.mjs starts it:  node keeper.mjs <folder of the session>

import { rmSync } from "node:fs";
import { join } from "node:path";
import { Stop, forward, oneLine, readText, shorten } from "./base.mjs";
import { FOLDER, findWork, keep, loadCompany } from "./company.mjs";
import { PATIENCE, holdSession, inbox, readSession, saveSession } from "./sessions.mjs";
import { toolsOf } from "./tools.mjs";

const folder = process.argv[2];
const company = loadCompany();
const { code: tool } = await toolsOf(company);

async function nextTurn(path) {
  const message = path.match(/([\d-]+)\.json$/)[1];
  const { bot, work, path: repo, intro, text, behind } = JSON.parse(readText(path));
  const session = readSession(folder) || { bot, work, path: repo, id: "", turns: [] };
  if (session.tool !== tool.name) Object.assign(session, { tool: tool.name, id: "" }); // a new one, or the company changed tools
  const turn = { message, at: new Date().toISOString(), about: shorten(oneLine(text), 120) };
  session.turns = [...session.turns.slice(-30), turn];
  saveSession(folder, session);

  const record = join(folder, `${message}.txt`); // all that the program printed, for whoever has to look into it
  let result;
  try {
    result = await tool.turn({
      session,
      title: `${session.bot} ${session.work}`.trim(),
      prompt: session.id ? text : `${intro}\n\n${text}`,
      options: company.run || {},
      shared: FOLDER,
      record,
      began(id) {
        session.id = turn.session = id;
        saveSession(folder, session);
      },
    });
  } catch (error) {
    result = { ok: false, text: error instanceof Stop ? error.message : `the bridge itself failed: ${error.stack}`, wayOut: error.wayOut };
  }
  Object.assign(turn, { ended: new Date().toISOString() }, result);
  saveSession(folder, session);
  rmSync(path, { force: true });

  // `down` is still there to say so when a message isn't taken. Later than that, only the log can.
  const nobodyLooks = turn.session || behind || Date.now() - Number(message.split("-")[0]) > PATIENCE;
  if (!result.ok && nobodyLooks) {
    keep(
      company,
      () => ({ from: session.bot, work: session.work && findWork(company, session.work), event: "stuck", text: `its session in ${tool.name} ended with an error: ${result.text} All of it: ${forward(record)}` }),
      `${session.bot}: stuck`,
    );
  }
}

// A message may come between the last look and the moment this one lets go, so it looks once more.
while (inbox(folder).length) {
  const held = await holdSession(folder, async () => {
    for (let [path] = inbox(folder); path; [path] = inbox(folder)) await nextTurn(path);
  });
  if (!held) break; // another keeper has this session, and reads the same inbox
}
