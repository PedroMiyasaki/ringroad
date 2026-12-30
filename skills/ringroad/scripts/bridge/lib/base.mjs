// What every part of the bridge leans on: errors with a way out, text, paths, and running other programs.
// Node 18.3 or later. No dependencies.

import { spawn, spawnSync } from "node:child_process";
import { createWriteStream, existsSync, readFileSync, statSync } from "node:fs";
import { delimiter, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const WINDOWS = process.platform === "win32";

/** The folder of this copy of the bridge: `<company folder>/bridge`, or the skill's own `scripts/bridge`. */
export const BRIDGE = dirname(dirname(fileURLToPath(import.meta.url)));

/** A failure the caller can act on: what went wrong, and the way out. */
export class Stop extends Error {
  constructor(message, wayOut = "", exitCode = 1) {
    super(message);
    this.wayOut = wayOut;
    this.exitCode = exitCode;
  }
}

// ---------------------------------------------------------------- text and paths

/** Windows opens C:/Users/ana/… too, and a shell doesn't eat it. */
export const forward = (path) => String(path).replace(/\\/g, "/");

/** How anyone calls this copy of the bridge again. */
export const CALL = `node "${forward(BRIDGE)}"`;

export const isFile = (path) => Boolean(path) && existsSync(path) && statSync(path).isFile();
export const readText = (path) => readFileSync(path, "utf8").replace(/^\uFEFF/, "");
export const oneLine = (text) => String(text).replace(/\s+/g, " ").trim();
export const shorten = (text, max) => (text.length > max ? `${text.slice(0, max - 3)}...` : text);
export const pause = (ms) => new Promise((done) => setTimeout(done, ms));
/** The same for code that can't wait for a promise. */
export const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

/** The first JSON value in what a program printed; some print a line of their own before it. */
export function parseJson(text) {
  const start = String(text).search(/[{[]/);
  if (start < 0) return null;
  try {
    return JSON.parse(text.slice(start));
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- other programs

export function onPath(name) {
  const endings = WINDOWS ? (process.env.PATHEXT || ".EXE;.CMD;.BAT").toLowerCase().split(";") : [""];
  for (const folder of (process.env.PATH || "").split(delimiter).filter(Boolean)) {
    for (const ending of endings) {
      const path = join(folder, name + ending);
      if (isFile(path)) return path;
    }
  }
  return null;
}

/**
 * npm puts a .cmd in front of most command lines on Windows. Starting one goes through the shell, which would read
 * a message as commands. What it starts stands in its last line, the one that hands everything on (%*): a program, or
 * a script for Node, which may have no ending at all.
 */
function behindShim(program) {
  if (/\.[cm]?js$/i.test(program)) return { file: process.execPath, first: [program] };
  if (!WINDOWS || !/\.(cmd|bat)$/i.test(program)) return { file: program, first: [] };
  const text = readText(program);
  const last = text.split(/\r?\n/).findLast((line) => line.includes("%*"));
  const target = last?.match(/"%~?dp0%?\\([^"]+)"\s+%\*/i)?.[1];
  const path = target && join(dirname(program), target);
  if (isFile(path) && /\.exe$/i.test(path)) return { file: path, first: [] };
  if (isFile(path) && /\bnode\b/i.test(text)) return { file: process.execPath, first: [path] };
  throw new Stop(`${forward(program)} can't be started without a shell, which would read a message as commands.`, "Install the tool's own program instead of this wrapper.");
}

/** Runs a program with a list of arguments, so no shell ever parses a message, and waits for its end. */
export function run(program, args, { input, env, cwd, timeout = 60_000 } = {}) {
  const { file, first } = behindShim(program);
  const result = spawnSync(file, [...first, ...args], {
    encoding: "utf8",
    input,
    env,
    cwd,
    timeout,
    windowsHide: true,
    maxBuffer: 64 * 1024 * 1024,
  });
  return { code: result.status ?? 1, out: result.stdout || "", err: result.stderr || result.error?.message || "" };
}

/** The same for something that takes minutes: it hands over each line as it comes, and keeps all of it in a file. */
export function follow(program, args, { input = "", env, cwd, record, onLine = () => {} } = {}) {
  const { file, first } = behindShim(program);
  const child = spawn(file, [...first, ...args], { env, cwd, windowsHide: true, stdio: ["pipe", "pipe", "pipe"] });
  const kept = record ? createWriteStream(record, { flags: "a" }) : null;
  let out = "";
  let err = "";
  let rest = "";
  child.stdout.setEncoding("utf8").on("data", (part) => {
    kept?.write(part);
    out += part;
    const lines = (rest + part).split("\n");
    rest = lines.pop();
    lines.forEach(onLine);
  });
  child.stderr.setEncoding("utf8").on("data", (part) => {
    kept?.write(part);
    err += part;
  });
  child.stdin.on("error", () => {}); // it may not read its input at all
  child.stdin.end(input);
  return new Promise((done) => {
    const end = (code, trouble = "") => {
      if (rest) onLine(rest);
      kept?.end();
      done({ code, out, err: err || trouble });
    };
    child.once("error", (error) => end(1, error.message));
    child.once("close", (code) => end(code ?? 1));
  });
}

/** Whether a process is still there. Signal 0 only asks. */
export function isAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code === "EPERM";
  }
}

// OpenBot runs its agents with its own model connection and GitHub sign-in in the environment. A program that the
// bridge starts for the person has to use the person's own, so those stay behind.
const OPENBOTS = /^(AGENT$|AI_AGENT$|ANTHROPIC_|CLAUDE|CODEX_|OPENAI_|OPENCODE(?!_CONFIG_DIR$|_CLAUDE_PATH$)|OPENBOT_|GH_|GITHUB_|GIT_CONFIG_|GIT_EDITOR$|GIT_SEQUENCE_EDITOR$|MCP_|DISABLE_AUTOUPDATER$)/i;
// Any other agent's session leaves marks that a session started from it would take for its own.
const SESSIONS = /^(CLAUDECODE$|CLAUDE_CODE_(ENTRYPOINT|SESSION|MESSAGING|SSE)|CLAUDE_JOB_DIR$|CODEX_THREAD|OPENCODE_SESSION|CURSOR_AGENT$)/i;

/** The environment of the person's own programs. */
export function personsEnv() {
  const left = process.env.OPENBOT_AGENT_PROCESS ? OPENBOTS : SESSIONS;
  return Object.fromEntries(Object.entries(process.env).filter(([name]) => !left.test(name)));
}