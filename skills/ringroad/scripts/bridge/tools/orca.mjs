// Orca, orca.dev: a desktop app where each repo has a bot of its own, with a chat and a memory, that starts coding
// sessions in worktrees. The bots stay, so a message goes into a chat that is already there.

import { spawnSync } from "node:child_process";
import { homedir } from "node:os";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { CALL, Stop, WINDOWS, forward, isFile, onPath, oneLine, parseJson, pause, personsEnv, run, shorten } from "../lib/base.mjs";
import { reach } from "../lib/company.mjs";
import { textProblems } from "../lib/texts.mjs";

const AGENTS = ["claude", "codex", "opencode2", "opencode", "grok", "cursor-agent", "gemini"]; // what a bot there can run on

function commandLine() {
  const named = process.env.ORCA_CLI_COMMAND;
  const places = [
    named && (isAbsolute(named) ? named : onPath(named)),
    onPath(process.platform === "linux" ? "orca-ide" : "orca"), // on Linux, plain `orca` is GNOME's screen reader
    WINDOWS && join(process.env.LOCALAPPDATA || "", "Programs", "orca", "resources", "bin", "orca.exe"),
    process.platform === "darwin" && "/Applications/Orca.app/Contents/Resources/bin/orca",
  ];
  const found = places.find((path) => path && isFile(path));
  if (!found) return null;
  const exe = found.replace(/\.cmd$/i, ".exe"); // the .cmd can't carry every message, and the .exe beside it can
  return isFile(exe) ? exe : found;
}

/** The name Orca has for the paired computer where its bots are, or nothing when that is this one. */
const pairedComputer = (company) => (company ? reach(company).computer : "");

function wayOut(code, company) {
  if (code === "runtime_unavailable") {
    const there = pairedComputer(company);
    return there ? `Orca on ${there} doesn't answer: that computer must be on, with Orca open and paired.` : `Orca is closed, or still starting. To open it: ${CALL} open`;
  }
  if (code === "runtime_access_denied") return "This agent isn't allowed to reach Orca. The person widens its access; in OpenBot that is its settings, Permissions, Access.";
  return "";
}

function orca(company, args, options) {
  const program = commandLine();
  if (!program) throw new Stop("Orca's command line was not found.", "The person installs Orca (orca.dev), or sets ORCA_CLI_COMMAND to its full path.");
  const there = pairedComputer(company);
  const { out, err } = run(program, [...args, ...(there ? ["--environment", there] : []), "--json"], options);
  const answer = parseJson(out);
  if (answer?.ok) return answer.result;
  const error = answer?.error || { code: "no_answer", message: shorten(oneLine(err || out || "it said nothing"), 400) };
  throw Object.assign(new Stop(`Orca: ${error.message} (${error.code})`, wayOut(error.code, company)), { code: error.code, requestId: error.data?.orchestrationRequestId });
}

function isOpen(company) {
  const status = orca(company, ["status"], { timeout: 30_000 });
  return Boolean(status.runtime?.reachable ?? status.app?.running);
}

/** The address of a bot's Home Chat. It is looked up every time, because a Home Chat can be replaced. */
function homeChat(company, bot) {
  const { chats = [] } = orca(company, ["bot", "chats", "--bot", bot]);
  const home = chats.find((chat) => chat.home && !chat.closed);
  if (!home) throw new Stop(`${bot} has no open Home Chat.`, `The person opens ${bot} once in Orca, under Bots.`);
  return `orca_session_id:${String(home.id).replace(/^chat:/, "")}`;
}

function lastAnswer(company, address) {
  const { entries = [] } = orca(company, ["agent", "read", address, "--limit", "6"]);
  return entries.filter(({ kind, role, text }) => kind === "message" && role === "assistant" && text).at(-1)?.text || "";
}

export default {
  side: "code",
  name: "Orca",
  hasStandingBots: true,

  /** A bot runs its commands from its own home, so it can be told apart without --from. */
  nameHere: () => forward(process.cwd()).match(/\/\.orca\/bots\/([^/]+)/)?.[1],

  checkComputer(add, company) {
    const program = commandLine();
    if (!program) return add("Orca", "missing", "its command line was not found", "The person installs Orca (orca.dev), or sets ORCA_CLI_COMMAND to its full path.");
    add("Orca", "ok", forward(program));
    try {
      const open = isOpen(company);
      add("Orca, open", open ? "ok" : "missing", open ? "it answers" : "it is closed", open ? "" : wayOut("runtime_unavailable", company));
    } catch (error) {
      add("Orca, open", "missing", error.message, error.wayOut);
    }
    if (pairedComputer(company)) return;
    const here = AGENTS.filter(onPath);
    add("coding agent", here.length ? "ok" : "missing", here.length ? `on this computer: ${here.join(", ")}. Its bots and their workers run on one of them` : "none of those that Orca can run was found", here.length ? "" : "The person installs one and signs in to it.");
  },

  checkBots(company, add) {
    let bots;
    try {
      ({ bots } = orca(company, ["bot", "list"], { timeout: 30_000 }));
    } catch (error) {
      return add("repo bots", "missing", error.message, error.wayOut);
    }
    for (const { bot: name } of company.repos) {
      const bot = bots.find((entry) => entry.name.toLowerCase() === name.toLowerCase());
      if (!bot) add(name, "missing", "doesn't exist in Orca", "The person presses Create bot on its card, or makes it in Orca: Bots, +, New bot.");
      else if (bot.paused) add(name, "missing", "is paused", "The person resumes it in Orca.");
      else if (!bot.chats?.home) add(name, "missing", "has no open Home Chat", "The person opens it once in Orca, under Bots.");
      else {
        // On another computer its files can't be read from here.
        const problems = pairedComputer(company) ? [] : textProblems(join(homedir(), ".orca", "bots", bot.name, "SOUL.md"), { engineering: true });
        add(name, problems.length ? "missing" : "ok", problems.length ? `its SOUL.md: ${problems.join("; ")}` : shorten(bot.specialty || "no description yet", 100));
      }
    }
  },

  async send({ company, bot, text, now, wait }) {
    const address = homeChat(company, bot);
    const args = ["agent", "send", address, text, ...(now ? ["--now"] : [])];
    let sent;
    try {
      sent = orca(company, args);
    } catch (error) {
      if (!error.requestId) throw error;
      // The answer was lost, not the message: this replays the same send, and never sends twice.
      sent = orca(company, [...args, "--retry-request", error.requestId]);
    }
    const state = sent.receipt.delivery === "admitted_queued" && !now ? "queued" : "taken";
    return {
      state,
      async answer(seconds) {
        const turn = orca(company, ["agent", "wait", sent.receipt.requestId, "--timeout", String(seconds)], { timeout: (seconds + 30) * 1000 });
        if (turn.status === "done") return lastAnswer(company, address) || `Its turn ended (${turn.outcome}) and it said nothing.`;
        if (turn.status !== "timed_out") return `Orca can't tell how that turn ended (${turn.status}).`;
        return turn.blockedOn ? `${bot} waits for the person in Orca (${turn.blockedOn}).` : null;
      },
    };
  },

  read({ company, bot, limit }) {
    const { state, entries = [] } = orca(company, ["agent", "read", homeChat(company, bot), "--limit", String(limit)]);
    console.log(`${bot}: ${state === "working" ? "working" : state || "no turn is running"}`);
    for (const { kind, role, text } of entries) {
      if (text && (kind === "message" || kind === "error")) console.log(`\n${kind === "error" ? "error" : role}:\n${text.trim()}`);
    }
  },

  /**
   * Starts Orca without this program's environment. `orca open` would hand it over, and inside a bot's tool that carries
   * the tool's own model connection and sign-ins: every coding session in Orca would then use those.
   */
  async open(company, seconds) {
    if (pairedComputer(company)) throw new Stop(`Orca runs on ${pairedComputer(company)}.`, "The person opens it there.");
    if (isOpen(company)) return console.log("Orca is open.");
    const app = resolve(dirname(commandLine()), "..", "..", "Orca.exe");
    if (WINDOWS && isFile(app)) {
      // The desktop starts it, so it gets the person's environment. explorer.exe ends with 1 even when that worked.
      spawnSync(join(process.env.SystemRoot || "C:\\Windows", "explorer.exe"), [app]);
    } else {
      run(commandLine(), ["open"], { env: personsEnv() });
    }
    for (const until = Date.now() + seconds * 1000; Date.now() < until; ) {
      await pause(2_000);
      try {
        if (isOpen(company)) return console.log("Orca is open.");
      } catch {
        // Still starting.
      }
    }
    throw new Stop("Orca doesn't answer yet.", "The person opens it from its icon. Then run check.");
  },
};
