// OpenBot, openbot.run: a desktop app where every bot is an agent with a chat, a folder and an AGENTS.md of its own.

import { createHmac } from "node:crypto";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { Stop, WINDOWS, forward, isFile, oneLine, parseJson, run } from "../lib/base.mjs";

function commandLine() {
  const tail = ["resources", "cli", "openbot-cli.mjs"];
  const places = [
    process.env.OPENBOT_CLI,
    WINDOWS && join(process.env.LOCALAPPDATA || "", "Programs", "OpenBot", ...tail),
    process.platform === "darwin" && "/Applications/OpenBot.app/Contents/Resources/cli/openbot-cli.mjs",
    process.platform === "darwin" && join(homedir(), "Applications/OpenBot.app/Contents/Resources/cli/openbot-cli.mjs"),
    process.platform === "linux" && join("/opt/OpenBot", ...tail),
    process.platform === "linux" && join("/usr/lib/openbot", ...tail),
  ];
  return places.find((path) => path && isFile(path)) || null;
}

const turnItOn = (bot) => `OpenBot must be open, and the person must have turned on Local scripts for ${bot}: its settings, Permissions.`;

export default {
  side: "bots",
  name: "OpenBot",

  checkComputer(add) {
    const path = commandLine();
    add("OpenBot", path ? "ok" : "missing", path ? forward(path) : "its command line was not found", path ? "" : "The person installs OpenBot (openbot.run), or sets OPENBOT_CLI to the full path of openbot-cli.mjs.");
  },

  /** Can a program on this computer write to the chief? */
  checkWake({ chief }, add) {
    const path = commandLine();
    const agents = (path && parseJson(run(path, ["list", "--json"], { timeout: 30_000 }).out)?.agents) || [];
    const isOpen = agents.some(({ id, name }) => (chief.id ? id === chief.id : name.toLowerCase() === chief.bot.toLowerCase()));
    add(chief.bot, isOpen ? "ok" : "missing", isOpen ? "takes messages from this computer" : "takes no messages from this computer", isOpen ? "" : turnItOn(chief.bot));
  },

  /** The company folder is normally <OpenBot>/Shared/ringroad/<company>, and each bot's own is <OpenBot>/Agents/<id>. */
  instructionsOf({ id }, companyFolder) {
    const agents = [resolve(companyFolder, "..", "..", "..", "Agents"), join(homedir(), "OpenBot", "Agents")].find((path) => existsSync(path));
    return id && agents ? join(agents, id, "AGENTS.md") : null;
  },

  wake({ chief }, { message, id }) {
    const path = commandLine();
    if (!path) throw new Stop("OpenBot's command line was not found.", "Set OPENBOT_CLI to the full path of openbot-cli.mjs.");
    const result = run(path, ["run", chief.id || chief.bot, "-", "--id", id, "--json"], { input: message });
    if (!result.code) return;
    const reason = parseJson(result.out)?.error || oneLine(result.err) || `exit ${result.code}`;
    throw new Stop(`OpenBot: ${reason}`, result.code === 5 ? turnItOn(chief.bot) : "");
  },

  /** Its webhooks don't take the secret itself, but a signature made with it. */
  sign({ secret, id, body }) {
    const time = String(Math.floor(Date.now() / 1000));
    return {
      "X-OpenBot-Timestamp": time,
      "X-OpenBot-Delivery-Id": id,
      "X-OpenBot-Signature": `sha256=${createHmac("sha256", secret).update(`${time}.${id}.${body}`).digest("hex")}`,
    };
  },
};
