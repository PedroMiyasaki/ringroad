// Which program does what. A company names two tools in team.json: the one its bots live in, and the one its repos
// are worked on with. Each has a file in tools/, and tools/README.md says what such a file holds. A name with no file
// is fine: the bridge then falls back to what any tool can do, a webhook for bots and a printed message for code.

import { existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { BRIDGE, Stop } from "./base.mjs";

async function load(name, fallback) {
  if (!/^[a-z0-9][a-z0-9-]*$/i.test(name)) throw new Stop(`${name} is not the name of a tool.`, "Lowercase, with hyphens, such as claude-code.", 2);
  const own = join(BRIDGE, "tools", `${name.toLowerCase()}.mjs`);
  const path = existsSync(own) ? own : join(BRIDGE, "tools", `${fallback}.mjs`);
  const { default: tool } = await import(pathToFileURL(path));
  return path === own ? tool : { ...tool, name };
}

export async function toolsOf({ tools, start }) {
  const bots = await load(tools.bots, "any-bots");
  const code = start === "chief" ? { ...(await load("any-code", "any-code")), name: tools.code } : await load(tools.code, "any-code");
  if (bots.side !== "bots") throw new Stop(`${bots.name} is a coding tool, so it can't be tools.bots.`, "", 2);
  if (code.side !== "code") throw new Stop(`${code.name} is a tool for bots, so it can't be tools.code.`, "", 2);
  return { bots, code };
}

/** "openbot+orca", for a computer where no company exists yet. */
export function parsePair(text = "openbot+orca") {
  const [bots, code, more] = text.toLowerCase().split("+");
  if (!bots || !code || more) throw new Stop(`--tools takes two names joined by a plus, such as openbot+orca, not ${text}.`, "", 2);
  return { tools: { bots, code } };
}