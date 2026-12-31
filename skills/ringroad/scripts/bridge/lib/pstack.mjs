// pstack is a folder of Markdown files, so any agent that can read files can work with it. That folder can move, and
// most tools hide its skills from the list an agent sees. So nobody writes its paths down: they ask here.

import { existsSync, readdirSync, rmSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { BRIDGE, CALL, Stop, forward, isFile, onPath, oneLine, personsEnv, run, shorten } from "./base.mjs";

const SOURCE = "https://github.com/cursor/plugins.git";
const SKILLS = "pstack/skills"; // where they are in that repo
const NOTES = join(BRIDGE, "pstack.md"); // what its Cursor names are called in other tools

const ownCopy = () => join(homedir(), ".local", "share", "pstack");

/** Whether install-pstack made this copy. Any other one belongs to a tool or to the person, who update it themselves. */
const isDownload = (skills) => skills === forward(join(ownCopy(), SKILLS)) && existsSync(join(ownCopy(), ".git"));

/** The person's own git, with their own settings. */
function git(...args) {
  const program = onPath("git");
  if (!program) throw new Stop("git was not found.", "The person installs git.");
  return run(program, args, { env: personsEnv(), timeout: 300_000 });
}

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
export function pstackLines(what, skills = findPstack()) {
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

Before you read a repo, git fetch in it, each time. People merge there while you work, so its folder on this computer can be behind: what counts is the base branch on the remote.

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

  const opening = [
    `Read ${skills}/poteto-mode/worker.md before anything else.`,
    notes,
    "Others work on this computer at the same time. Give a server a port that you saw free, and stop only what you started yourself.",
  ];
  if (what === "verify") {
    opening.push(
      `Then read ${skill("principle-prove-it-works")}, ${skill("principle-test-behavior-not-implementation")} and ${skill("blast-radius")}: what counts as proof, and where a change breaks something else.`,
      "You wrote none of this change, and you fix nothing. Run it at its current head, and say what you did and what you saw.",
      "Your spec lists what its author thought of. Try that, and then use the change the way the people it is for will use it.",
      "Then try to break it: with the largest value and the smallest that somebody can give it, with nothing, twice in a row, and with what it depends on switched off.",
      "End with one word, pass or fail. It fails only for what this change breaks for somebody who can run into it. What was there before, what can't happen, or hardly matters, goes in a list of its own.",
    );
  } else if (playbookNames().includes(what)) {
    opening.push(
      `Then read ${skill("poteto-mode")}, and follow this playbook yourself, to its end: ${playbook(what)}`,
      "It ends at an open pull request. Never merge, deploy or force-push.",
      "Where the company does something in another way than pstack, such as the title of a pull request, the company's way wins.",
    );
  } else {
    throw new Stop(`pstack has no playbook called ${what}.`, `It has: ${playbookNames().join(", ")}. For a verifier: verify.`, 2);
  }
  return opening.join("\n");
}

/** Downloads pstack into one folder and changes no tool's settings. It can run again at any time. */
export function installPstack() {
  const there = findPstack();
  if (there) return `pstack is already on this computer, in ${there}. Nothing was changed. For a newer version: update-pstack.`;

  const folder = ownCopy();
  if (existsSync(folder) && readdirSync(folder).length) {
    throw new Stop(`${forward(folder)} is there already, and it isn't pstack.`, "The person says what to do with that folder.");
  }
  let step = git("clone", "--filter=blob:none", "--sparse", SOURCE, folder);
  if (!step.code) step = git("-C", folder, "sparse-checkout", "set", "pstack");
  if (step.code) {
    rmSync(folder, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); // half of it would stand in the way of the next try
    throw new Stop(`git could not fetch pstack: ${shorten(oneLine(step.err || "no answer"), 300)}`, "Look at the connection, then run this again.");
  }

  const skills = findPstack();
  if (!skills) throw new Stop(`${forward(folder)} was downloaded, and pstack isn't in it.`, `Look at ${SOURCE}: the folder may have moved.`);
  return `pstack is in ${skills}, from github.com/cursor/plugins. No tool's settings were changed.`;
}

/** The day whose pstack this copy has. Only for one that was downloaded here. */
export const pstackDay = (skills) => (isDownload(skills) && onPath("git") ? git("-C", ownCopy(), "log", "-1", "--format=%cs").out.trim() : "");

const SHOWN = 10; // changes: a copy of last year has hundreds

/**
 * Brings the downloaded copy up to date, and says what changed, because the bots do what it says. The new version is
 * looked at before anything changes: it is somebody else's, and the bots are sent to some of its files by name.
 */
export function updatePstack() {
  const skills = findPstack();
  if (!skills) throw new Stop("pstack is not on this computer.", PSTACK_WAY_OUT);
  if (!isDownload(skills)) throw new Stop(`The pstack in use is ${skills}, and it wasn't downloaded by install-pstack.`, "Whatever put it there updates it. For a plugin, that is the tool it belongs to.");

  const ask = (...args) => {
    const { code, out, err } = git("-C", ownCopy(), ...args);
    if (!code) return out.split("\n").filter(Boolean);
    throw new Stop(
      `git couldn't bring pstack up to date: ${shorten(oneLine(err || "no answer"), 300)}`,
      "The bots go on with the copy that is there. If somebody changed files in it, the person says what happens to them. Otherwise look at the connection, then run this again.",
    );
  };
  ask("fetch", "--quiet", "origin", "HEAD");

  const has = ask("ls-tree", "-r", "--name-only", "FETCH_HEAD", `${SKILLS}/`);
  const named = `${pstackLines("", SKILLS)}\n${pstackLines("verify", SKILLS)}`.match(/pstack\/skills\/[\w/-]+\.md/g);
  const gone = [...new Set(named)].filter((file) => !has.includes(file));
  if (gone.length) {
    throw new Stop(
      `The newest pstack has no ${shorten(gone.join(", "), 300)}, and this version of ringroad sends the bots there. So pstack stayed as it was.`,
      "Bring ringroad up to date first. If it already is, that is a bug in it: https://github.com/PedroMiyasaki/ringroad/issues",
    );
  }

  // One line for each pull request. Without --first-parent, a copy that has no history would call old commits new.
  const news = ask("log", "--first-parent", "--format=%cs %s", "HEAD..FETCH_HEAD", "--", "pstack");
  ask("merge", "--quiet", "--ff-only", "FETCH_HEAD");
  if (!news.length) return "This was the newest pstack already.";
  const older = news.length > SHOWN ? [`  and ${news.length - SHOWN} before these`] : [];
  return [`pstack is up to date, in ${skills}. What changed in it, the newest first:`, ...news.slice(0, SHOWN).map((line) => `  ${line}`), ...older, "A bot that has it open works with the new version from its next session on."].join("\n");
}
