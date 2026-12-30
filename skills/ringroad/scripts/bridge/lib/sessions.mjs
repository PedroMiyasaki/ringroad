// The coding sessions of the command-line tools. Each piece of work has one, remembered here by name, so that the next
// message about it reaches the same session. Most of these programs run one turn and end, so a small process of the
// bridge's stays behind while there is something to deliver: keeper.mjs. A message that comes in the middle of a turn
// waits in the inbox until that turn ends.

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { BRIDGE, Stop, follow, isFile, onPath, oneLine, parseJson, pause, personsEnv, readText, shorten, sleep } from "./base.mjs";
import { hold, isHeld } from "./locks.mjs";

export const STATE = join(BRIDGE, "state"); // of this computer only: .gitignore keeps it out of a shared folder
const GENERAL = "general"; // the session for what belongs to no piece of work
export const PATIENCE = 45_000; // how long `down` waits to see a message taken

const plain = (name) => name.replace(/[^\p{L}\p{N}._-]+/gu, "-");
const folderOf = (bot, work) => join(STATE, plain(bot), plain(work || GENERAL));

/** Windows refuses, for a moment, a file that another process has open. */
function patiently(work) {
  for (let tries = 1; ; tries++) {
    try {
      return work();
    } catch (error) {
      if (tries === 20 || !/^(EPERM|EACCES|EBUSY)$/.test(error.code)) throw error;
      sleep(25);
    }
  }
}

/** Written beside and then moved, because somebody may be reading the old one at this moment. */
function writeWhole(path, value) {
  const beside = `${path}.${process.pid}`;
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(beside, JSON.stringify(value, null, 1));
  patiently(() => renameSync(beside, path));
}

export const readSession = (folder) => patiently(() => (isFile(join(folder, "session.json")) ? JSON.parse(readText(join(folder, "session.json"))) : null));

/** Only for the keeper that holds the session: with one writer, nobody's news is written over. */
export const saveSession = (folder, session) => writeWhole(join(folder, "session.json"), session);

/** The messages that wait, oldest first. */
export function inbox(folder) {
  const path = join(folder, "inbox");
  return existsSync(path) ? readdirSync(path).filter((name) => name.endsWith(".json")).sort().map((name) => join(path, name)) : [];
}

// ---------------------------------------------------------------- one keeper for each session

const lockOf = (folder) => join(folder, "keeper.pid");
const isKept = (folder) => isHeld(lockOf(folder));

/** Holds the session for this process while `work` runs. False when another keeper has it. */
export const holdSession = (folder, work) => hold(lockOf(folder), work);
/** It outlives this command, and has no console, so nothing opens on the person's screen. */
function startKeeper(folder) {
  spawn(process.execPath, [join(BRIDGE, "lib", "keeper.mjs"), folder], { cwd: BRIDGE, detached: true, env: personsEnv(), stdio: "ignore", windowsHide: true }).unref();
}

// ---------------------------------------------------------------- deliver, wait, read

const turnOf = (folder, message) => readSession(folder)?.turns.findLast((turn) => turn.message === message);

/** Hands a message to the session of that piece of work, and says how it was taken. `intro` goes in front of the first one. */
export async function deliver({ tool, repo, work, intro, text }) {
  const folder = folderOf(repo.bot, work);
  const message = `${Date.now()}-${process.pid}`;
  const behind = isKept(folder); // it goes along, because nobody will be looking when the turn of this message comes
  writeWhole(join(folder, "inbox", `${message}.json`), { bot: repo.bot, work: work || "", path: repo.path, intro, text, behind });
  if (!isKept(folder)) startKeeper(folder);

  for (const until = Date.now() + PATIENCE; Date.now() < until; ) {
    await pause(250);
    const turn = turnOf(folder, message);
    if (turn?.ended && !turn.ok) throw new Stop(`${tool.name} didn't take it: ${turn.text}`, turn.wayOut || "");
    if (turn?.session) return { folder, message, state: "taken" };
    if (!turn && behind) return { folder, message, state: "queued" };
  }
  return { folder, message, state: "slow" };
}

/** Waits for the end of the turn that a message started, and gives back its answer. */
export async function answerTo({ folder, message }, seconds) {
  for (const until = Date.now() + seconds * 1000; Date.now() < until; await pause(1000)) {
    const turn = turnOf(folder, message);
    if (turn?.ended) return turn;
  }
  return null;
}

/** Every session of a repo bot on this computer, the one that moved last first. */
export function sessionsOf(bot, work) {
  const home = join(STATE, plain(bot));
  const names = work ? [plain(work)] : existsSync(home) ? readdirSync(home) : [];
  return names
    .map((name) => join(home, name))
    .map((folder) => ({ folder, session: readSession(folder), busy: isKept(folder), waiting: inbox(folder).length }))
    .filter(({ session }) => session)
    .sort((one, two) => (two.session.turns.at(-1)?.at || "").localeCompare(one.session.turns.at(-1)?.at || ""));
}

// ---------------------------------------------------------------- a turn

/**
 * A turn, for the programs that run one and end: Codex, Grok Build, OpenCode. They print one JSON object to a line, and
 * `see` picks from each what matters: the id of the session, the text of an answer, an error.
 */
export async function oneRun({ command, args, input, session, record, began, see }) {
  const program = onPath(command);
  if (!program) throw new Stop(`the command ${command} is not on this computer`);
  let text = "";
  let trouble = "";
  let known = false;
  const { code, err } = await follow(program, args, {
    cwd: session.path,
    env: personsEnv(),
    input,
    record,
    onLine(line) {
      const event = line.trim().startsWith("{") && parseJson(line);
      if (!event) return;
      const seen = see(event) || {};
      if (seen.id && !known) began(seen.id);
      known ||= Boolean(seen.id);
      text = seen.text || text;
      trouble = seen.error || trouble;
    },
  });
  if (code) return { ok: false, text: shorten(oneLine(trouble || err || `it ended with code ${code} and said nothing`), 400) };
  return { ok: true, text };
}
