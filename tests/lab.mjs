// A made-up computer for each test: its own home, its own PATH, and stand-ins for the programs that would cost money,
// open a window or reach the network. git and Node are the real ones.

import { spawn, spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const WINDOWS = process.platform === "win32";
export const SKILL = join(dirname(dirname(fileURLToPath(import.meta.url))), "skills", "ringroad");
export const OWN = join(SKILL, "scripts", "bridge");

export const forward = (path) => path.replace(/\\/g, "/");
export const pause = (ms) => new Promise((done) => setTimeout(done, ms));

const gitFolder = dirname(spawnSync(WINDOWS ? "where" : "which", ["git"], { encoding: "utf8" }).stdout.split(/\r?\n/)[0]);

/** Word for word what npm writes, because the bridge has to read it. */
const NPM_CMD = `@ECHO off
GOTO start
:find_dp0
SET dp0=%~dp0
EXIT /b
:start
SETLOCAL
CALL :find_dp0

IF EXIST "%dp0%\\node.exe" (
  SET "_prog=%dp0%\\node.exe"
) ELSE (
  SET "_prog=node"
  SET PATHEXT=%PATHEXT:;.JS;=;%
)

endLocal & goto #_undefined_# 2>NUL || title %COMSPEC% & "%_prog%"  "%dp0%\\<script>" %*
`;

export function put(path, text) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, typeof text === "string" ? text : JSON.stringify(text, null, 2));
}

export class Computer {
  constructor(t, { pstack = true } = {}) {
    // With a space, as in many people's names. And by its real path: on a Mac the temporary folder is a link, and on
    // GitHub's Windows it has a short name, RUNNER~1.
    this.home = realpathSync.native(mkdtempSync(join(tmpdir(), "ringroad ")));
    this.bin = join(this.home, "bin");
    this.env = {};
    mkdirSync(this.bin);
    if (pstack) this.addPstack();
    t.after(() => rmSync(this.home, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 }));
  }

  /** The least that pstack can be: the names, not the text. */
  addPstack(at = join(".local", "share", "pstack", "pstack", "skills")) {
    for (const name of ["poteto-mode", "how", "why", "blast-radius", "architect", "interrogate", "principle-prove-it-works", "principle-test-behavior-not-implementation"]) {
      put(join(this.home, at, name, "SKILL.md"), `# ${name}`);
    }
    put(join(this.home, at, "poteto-mode", "worker.md"), "# worker");
    for (const name of ["bug-fix", "feature", "refactoring", "investigation", "multi-phase-plan"]) put(join(this.home, at, "poteto-mode", "playbooks", `${name}.md`), `# ${name}`);
  }

  /**
   * A stand-in for a program: `body` is JavaScript that sees `args`, `cwd`, `stdin`, `say` and `note`. It is installed
   * the way npm does it, which on Windows is a script with no ending behind a .cmd. Gives back the path of the script.
   */
  addProgram(name, body) {
    const script = join(this.home, "npm", name, "bin", name);
    const calls = join(this.home, `${name.replace(/\.\w+$/, "")}.calls`);
    put(
      script,
      `#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");
const args = process.argv.slice(2);
const cwd = process.cwd();
const home = ${JSON.stringify(this.home)};
const stdin = () => fs.readFileSync(0, "utf8");
const say = (value) => console.log(typeof value === "string" ? value : JSON.stringify(value));
const note = (value) => fs.appendFileSync(${JSON.stringify(calls)}, JSON.stringify(value) + "\\n");
${body}
`,
    );
    if (WINDOWS) put(join(this.bin, `${name}.cmd`), NPM_CMD.replace("<script>", `..\\npm\\${name}\\bin\\${name}`).replace(/\n/g, "\r\n"));
    else {
      chmodSync(script, 0o755);
      symlinkSync(script, join(this.bin, name));
    }
    return script;
  }
  calls(name) {
    const path = join(this.home, `${name}.calls`);
    return existsSync(path) ? readFileSync(path, "utf8").trim().split("\n").map((line) => JSON.parse(line)) : [];
  }

  read(path) {
    return readFileSync(join(this.home, path), "utf8");
  }

  /** Only what a program needs to run, so that nothing of the computer this test runs on gets in. */
  environment() {
    const kept = ["SystemRoot", "SystemDrive", "ComSpec", "PATHEXT", "TEMP", "TMP", "TMPDIR", "LANG"].filter((name) => process.env[name]).map((name) => [name, process.env[name]]);
    return {
      ...Object.fromEntries(kept),
      HOME: this.home,
      USERPROFILE: this.home,
      LOCALAPPDATA: join(this.home, "AppData", "Local"),
      PATH: [this.bin, gitFolder, dirname(process.execPath), ...(WINDOWS ? [join(process.env.SystemRoot, "System32")] : ["/usr/bin", "/bin"])].join(delimiter),
      GIT_CONFIG_GLOBAL: join(this.home, "gitconfig"),
      GIT_CONFIG_NOSYSTEM: "1",
      ...this.env,
    };
  }

  /** node "<bridge>" ...args */
  bridge(at, ...args) {
    const { status, stdout, stderr } = spawnSync(process.execPath, [at, ...args], { cwd: this.cwd || this.home, encoding: "utf8", env: this.environment(), windowsHide: true, timeout: 120_000 });
    return { code: status, out: stdout, err: stderr, all: stdout + stderr };
  }

  /** The same without blocking this process, for a test that has to answer the bridge meanwhile. */
  bridgeMeanwhile(at, ...args) {
    const child = spawn(process.execPath, [at, ...args], { cwd: this.home, env: this.environment(), windowsHide: true });
    let all = "";
    for (const stream of [child.stdout, child.stderr]) stream.setEncoding("utf8").on("data", (part) => (all += part));
    return new Promise((done) => child.once("close", (code) => done({ code, all })));
  }

  git(at, ...args) {
    const { status, stdout, stderr } = spawnSync("git", ["-C", at, "-c", "user.name=ana", "-c", "user.email=ana@acme.test", ...args], { encoding: "utf8", env: this.environment(), windowsHide: true });
    if (status) throw new Error(`git ${args.join(" ")}: ${stderr}`);
    return stdout.trim();
  }

  repo(name) {
    const path = join(this.home, "code", name);
    put(join(path, "README.md"), `# ${name}`);
    this.git(path, "init", "--quiet", "--initial-branch=main");
    this.git(path, "add", ".");
    this.git(path, "commit", "--quiet", "--message=First");
    return path;
  }

  /** Acme, set up the way the skill does it, with the two tools that a test asks for. */
  company(tools, more = {}) {
    const folder = join(this.home, "OpenBot", "Shared", "ringroad", "acme");
    const made = this.bridge(OWN, "init", folder);
    if (made.code) throw new Error(made.all);
    const config = {
      company: "acme",
      person: "Ana",
      tools,
      chief: { bot: "chief-acme", id: "agent-1", folder: "engineering" },
      areas: [{ bot: "marketing-acme", id: "agent-2", folder: "marketing" }],
      repos: [{ bot: "acme-api", path: forward(join(this.home, "code", "acme-api")) }],
      ...more,
    };
    put(join(folder, "team.json"), config);
    put(join(folder, "engineering", "area.md"), "# Engineering, Acme");
    put(join(folder, "marketing", "area.md"), "# Marketing, Acme");
    put(join(folder, "engineering", "repos", "acme-api.md"), "# acme-api\n\nI always work with pstack.");
    put(join(folder, "engineering", "tickets", "0007-export.md"), "# 0007: Export orders as CSV\n\nStatus: open\nPlaybook: feature\nWaiting for it: marketing-acme\n");
    put(join(folder, "engineering", "tickets", "_template.md"), "# 0001: <what>\n\nStatus: open\n");
    put(join(folder, "engineering", "chief.md"), "I lead engineering, always with pstack.");
    put(join(folder, "marketing", "lead.md"), "I lead marketing.");
    put(join(this.home, "OpenBot", "Agents", "agent-1", "AGENTS.md"), "I lead engineering, always with pstack. `node x down <repo bot>`");
    put(join(this.home, "OpenBot", "Agents", "agent-2", "AGENTS.md"), "I lead marketing.");
    return new Company(this, folder, config);
  }
}

class Company {
  constructor(computer, folder, config) {
    Object.assign(this, { computer, folder, config, at: join(folder, "bridge") });
  }

  bridge(...args) {
    return this.computer.bridge(this.at, ...args);
  }

  configure(more) {
    put(join(this.folder, "team.json"), Object.assign(this.config, more));
  }

  read(path) {
    return readFileSync(join(this.folder, path), "utf8");
  }

  get log() {
    return existsSync(join(this.folder, "log.md")) ? this.read("log.md").split("\n").filter((line) => line.startsWith("- ")) : [];
  }

  /** The rows of `check`, by name. */
  check() {
    const { rows, computer, ok } = JSON.parse(this.bridge("check", "--json").out);
    return { ok, ...Object.fromEntries([...computer, ...rows].map((row) => [row.name, row])) };
  }

  /** The same company folder, as another computer has it. */
  sameAt(folder) {
    return new Company(this.computer, folder, this.config);
  }
}

/** Waits for something that another process does. */
export async function until(isSo, what, seconds = 30) {
  for (const end = Date.now() + seconds * 1000; Date.now() < end; await pause(100)) if (await isSo()) return;
  throw new Error(`Waited ${seconds} s for ${what}`);
}
