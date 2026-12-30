// pstack is a folder of Markdown files, so any agent that can read files can work with it. That folder can move, and
// most tools hide its skills from the list an agent sees. So nobody writes its paths down: they ask here.

import { existsSync, readdirSync, rmSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { BRIDGE, CALL, Stop, forward, isFile, onPath, oneLine, personsEnv, run, shorten } from "./base.mjs";

const SOURCE = "https://github.com/cursor/plugins.git";
const NOTES = join(BRIDGE, "pstack.md"); // what its Cursor names are called in other tools

const ownCopy = () => join(homedir(), ".local", "share", "pstack");

/** Where it can be, in the order they win: a folder named by hand, the copy made here, then each tool's own places. */
const places = () =>
  [
    process.env.RINGROAD_PSTACK,
    ownCopy(),
    ...[".claude", ".cursor", ".codex", ".grok"].map((tool) => join(homedir(), tool, "plugins")),
    ...[".agents", ".claude", ".cursor", ".codex", ".grok"].map((tool) => join(homedir(), tool, "skills")),
    join(process.env.XDG_CONFIG_HOME || join(homedir(), ".config"), "opencode", "skills"),
  ].filter(Boolean);

/** Every folder under this one that holds pstack's skills. A plugin cache can keep more than one version. */
function skillsFolders(folder, levels = 6) {
  if (isFile(join(folder, "poteto-mode", "SKILL.md"))) return [folder];
  let entries = [];
  try {
    if (levels) entries = readdirSync(folder, { withFileTypes: true });
  } catch {
    // Not on this computer.
  }
  return entries
    .filter((entry) => entry.isDirectory() && entry.name !== "node_modules" && entry.name !== ".git")
    .flatMap((entry) => skillsFolders(join(folder, entry.name), levels - 1));
}

/** The folder that holds pstack's skills, or null. Of several versions in one place, the newest. */
export function findPstack() {
  const age = (folder) => statSync(join(folder, "poteto-mode", "SKILL.md")).mtimeMs;
  for (const place of places()) {
    const [newest] = skillsFolders(place).sort((one, two) => age(two) - age(one));
    if (newest) return forward(newest);
  }
  return null;
}

/** The kinds of work it has a playbook for. None when it isn't on this computer. */
export function playbookNames() {
  const skills = findPstack();
  return skills ? readdirSync(join(skills, "poteto-mode", "playbooks")).map((name) => name.replace(/\.md$/, "")) : [];
}

export const PSTACK_WAY_OUT = `With the person's yes: ${CALL} install-pstack`;

/** What to read, for whoever leads and for the opening of a worker's spec. */
export function pstackLines(what) {
  const skills = findPstack();
  if (!skills) throw new Stop("pstack is not on this computer.", PSTACK_WAY_OUT);
  const skill = (name) => `${skills}/${name}/SKILL.md`;
  const playbook = (name) => `${skills}/poteto-mode/playbooks/${name}.md`;
  const notes = `Then read ${forward(NOTES)}, which says what pstack's Cursor names are called in your tool.`;

  if (!what) {
    return `Your own engineering work: finding out, deciding, writing a ticket or a spec, checking production.
Once per session, read ${skill("poteto-mode")}.
${notes}
After that, open what fits the work in hand and follow its steps:
  a question, a cause, a triage         ${playbook("investigation")}
  how something works, why it is so     ${skill("how")} and ${skill("why")}
  what a change could break elsewhere   ${skill("blast-radius")}
  a design, above all across repos      ${skill("architect")}
  a design that is contested            ${skill("interrogate")}
  work for more than one pull request   ${playbook("multi-phase-plan")}

You lead, so where a playbook builds, a worker does it. The kinds of work, by the name of their playbook:
  bug-fix           something doesn't do what it should
  feature           something new
  refactoring       the same behaviour, in better code
  perf-issue        something is slow
  prototype         a choice that is settled by trying it
  autopilot-stack   several pull requests that build on each other
A builder's spec opens with what this prints:  ${CALL} pstack <one of these>
A verifier's, with what this prints:           ${CALL} pstack verify`;
  }

  const opening = [`Read ${skills}/poteto-mode/worker.md before anything else.`, notes];
  if (what === "verify") {
    opening.push(
      `Then read ${skill("principle-prove-it-works")}, ${skill("principle-test-behavior-not-implementation")} and ${skill("blast-radius")}: what counts as proof, and where a change breaks something else.`,
      "You wrote none of this change, and you fix nothing. Run it at its current head, and say what you did and what you saw.",
    );
  } else if (playbookNames().includes(what)) {
    opening.push(
      `Then read ${skill("poteto-mode")}, and follow this playbook yourself, to its end: ${playbook(what)}`,
      "It ends at an open pull request. Never merge, deploy or force-push.",
    );
  } else {
    throw new Stop(`pstack has no playbook called ${what}.`, `It has: ${playbookNames().join(", ")}. For a verifier: verify.`, 2);
  }
  return opening.join("\n");
}

/** Downloads pstack into one folder and changes no tool's settings. It can run again at any time. */
export function installPstack() {
  const there = findPstack();
  if (there) return `pstack is already on this computer, in ${there}. Nothing was changed.`;

  const folder = ownCopy();
  if (existsSync(folder) && readdirSync(folder).length) {
    throw new Stop(`${forward(folder)} is there already, and it isn't pstack.`, "The person says what to do with that folder.");
  }
  const git = onPath("git");
  if (!git) throw new Stop("git was not found.", "The person installs git.");
  const options = { env: personsEnv(), timeout: 300_000 };
  let step = run(git, ["clone", "--filter=blob:none", "--sparse", SOURCE, folder], options);
  if (!step.code) step = run(git, ["-C", folder, "sparse-checkout", "set", "pstack"], options);
  if (step.code) {
    rmSync(folder, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); // half of it would stand in the way of the next try
    throw new Stop(`git could not fetch pstack: ${shorten(oneLine(step.err || "no answer"), 300)}`, "Look at the connection, then run this again.");
  }

  const skills = findPstack();
  if (!skills) throw new Stop(`${forward(folder)} was downloaded, and pstack isn't in it.`, `Look at ${SOURCE}: the folder may have moved.`);
  return `pstack is in ${skills}, from github.com/cursor/plugins. No tool's settings were changed.`;
}
