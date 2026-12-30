// Claude Code, through its background sessions: they go on without a terminal, move to a worktree of their own before
// they edit, and show up in the person's agent view (`claude agents`), where they can be opened and answered.
// Tried with Claude Code 2.1.358.

import { readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { Stop, isAlive, isFile, oneLine, onPath, parseJson, pause, personsEnv, readText, run, shorten } from "../lib/base.mjs";

function claude(args, cwd) {
  const program = onPath("claude");
  if (!program) throw new Stop("the command claude is not on this computer");
  return run(program, args, { cwd, env: personsEnv(), timeout: 120_000 });
}

/** The session as Claude Code lists it: working, blocked, done, failed or stopped, with a pid while its process lives. */
function look(session) {
  const list = parseJson(claude(["agents", "--json", "--all", "--cwd", session.path], session.path).out);
  return Array.isArray(list) ? list.find((entry) => entry.sessionId === session.id || entry.id === session.id) : null;
}

async function until(session, isSo) {
  for (let wait = 2_000; ; wait = Math.min(wait * 1.5, 45_000)) {
    const entry = look(session);
    if (!entry || isSo(entry)) return entry;
    await pause(wait);
  }
}

/** Its last words, from the transcript that Claude Code keeps. The format may change, so nothing depends on finding them. */
function lastWords({ id }) {
  const projects = join(process.env.CLAUDE_CONFIG_DIR || join(homedir(), ".claude"), "projects");
  try {
    const path = readdirSync(projects).map((name) => join(projects, name, `${id}.jsonl`)).find(isFile);
    for (const line of readText(path).trimEnd().split("\n").reverse()) {
      const { type, message } = JSON.parse(line);
      const text = type === "assistant" && message.content.filter((part) => part.type === "text").map((part) => part.text).join("\n").trim();
      if (text) return text;
    }
  } catch {
    // No transcript, or one in another shape.
  }
  return "";
}

export default {
  side: "code",
  name: "Claude Code",
  toOpen: ({ id }) => `claude attach ${id.slice(0, 8)}`,

  checkComputer(add) {
    if (!onPath("claude")) return add("Claude Code", "missing", "the command claude was not found", "The person installs it, from code.claude.com, then runs claude once to sign in.");
    const status = parseJson(claude(["auth", "status"]).out);
    add("Claude Code", status?.loggedIn ? "ok" : "missing", status?.loggedIn ? oneLine(claude(["--version"]).out) : "nobody is signed in", status?.loggedIn ? "" : "The person runs claude auth login.");
  },

  async turn({ session, title, prompt, options, began }) {
    if (session.id) {
      const entry = await until(session, ({ state }) => state !== "working");
      if (entry?.waitingFor && entry.waitingFor !== "input needed") {
        throw new Stop(`it is waiting for the person in Claude Code (${entry.waitingFor})`, `The person opens it, with claude attach ${entry.id}, and answers there.`);
      }
      if (entry?.pid) {
        // While its process lives, a resumed session would be a copy, and the person would see two of them. The list
        // drops the process before it has really ended, so this asks the system.
        claude(["stop", entry.id], session.path);
        for (let i = 0; i < 100 && isAlive(entry.pid); i++) await pause(200);
      }
    }
    const started = claude(
      session.id
        ? ["--resume", session.id, "--bg", prompt] // any other option would make it a copy too
        : [
            "--bg", // no --add-dir: that folder would need a trust click of its own, and in this mode a session reaches it anyway
            ...(options.model ? ["--model", options.model] : []),
            ...(options.effort ? ["--effort", options.effort] : []),
            ...(options.args || []),
            ...["--permission-mode", "auto", "--name", title],
            prompt,
          ],
      session.path,
    );
    const short = started.out.concat(started.err).match(/backgrounded\W+([0-9a-f]{8})/)?.[1];
    if (started.code || !short) throw new Stop(shorten(oneLine(started.err || started.out || "it said nothing"), 400));
    const entry = look({ ...session, id: short });
    session = { ...session, id: entry?.sessionId || short };
    began(session.id);

    const end = await until(session, ({ state }) => state !== "working");
    if (end?.state === "failed") return { ok: false, text: lastWords(session) || "Claude Code calls it failed, and it said nothing" };
    const waits = end?.state === "blocked" ? `[It waits for the person in Claude Code: ${end.waitingFor || "input needed"}]\n` : "";
    return { ok: true, text: `${waits}${lastWords(session)}`.trim() };
  },
};
