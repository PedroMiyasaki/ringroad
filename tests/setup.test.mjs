import assert from "node:assert/strict";
import { existsSync, rmSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { Computer, OWN, SKILL, forward, put } from "./lab.mjs";

test("init puts the bridge in place, and later brings it up to date without touching what the company wrote", (t) => {
  const computer = new Computer(t);
  const company = computer.company({ bots: "openbot", code: "orca" });
  for (const file of ["bridge/bridge.mjs", "bridge/lib/base.mjs", "bridge/tools/orca.mjs", "playbook.md", ".gitignore", ".gitattributes"]) assert.ok(existsSync(join(company.folder, file)), file);

  company.bridge("log", "note", "--from", "acme-api", "here");
  put(join(company.folder, "bridge/lib/gone.mjs"), "// of an older version");
  put(join(company.folder, "bridge/state/acme-api/x.json"), "{}");
  put(join(company.folder, "playbook.md"), "Ours.");
  const { code, out } = computer.bridge(OWN, "init", company.folder);
  assert.equal(code, 0);
  assert.match(out, /playbook\.md: left as it is, because it differs/);
  assert.equal(company.read("playbook.md"), "Ours.");
  assert.equal(company.log.length, 1);
  assert.ok(existsSync(join(company.folder, "team.json")));
  assert.ok(existsSync(join(company.folder, "bridge/state/acme-api/x.json")));
  assert.ok(!existsSync(join(company.folder, "bridge/lib/gone.mjs")));
});

test("the company's own copy can't replace itself, and the skill's own copy belongs to no company", (t) => {
  const computer = new Computer(t);
  const company = computer.company({ bots: "openbot", code: "orca" });
  assert.match(company.bridge("init", company.folder).err, /This is that copy/);
  assert.match(computer.bridge(OWN, "log", "note", "--from", "x", "y").err, /belongs to no company/);
});

test("a computer can be checked before there is a company", (t) => {
  const computer = new Computer(t, { pstack: false });
  const { code, out } = computer.bridge(OWN, "check", "--tools", "openbot+orca");
  assert.equal(code, 1);
  assert.match(out, /MISSING +pstack +not on this computer\n +Engineering works with it.+install-pstack/);
  assert.match(out, /MISSING +OpenBot/);
  assert.match(out, /MISSING +Orca/);
  assert.match(computer.bridge(OWN, "check", "--tools", "openbot").err, /two names joined by a plus/);
  assert.match(computer.bridge(OWN, "check", "--tools", "orca+openbot").err, /is a (coding tool|tool for bots)/);
});

test("pstack is one download into one folder", (t) => {
  const computer = new Computer(t, { pstack: false });
  // GitHub, as this made-up computer sees it.
  const source = join(computer.home, "plugins");
  for (const name of ["poteto-mode", "how", "why"]) put(join(source, "pstack/skills", name, "SKILL.md"), `# ${name}`);
  put(join(source, "pstack/skills/poteto-mode/playbooks/feature.md"), "# feature");
  put(join(source, "another-plugin/README.md"), "# not ours");
  computer.git(source, "init", "--quiet", "--initial-branch=main");
  computer.git(source, "add", ".");
  computer.git(source, "commit", "--quiet", "--message=First");
  put(join(computer.home, "gitconfig"), `[url "file:///${forward(source).replace(/^\//, "")}"]\n\tinsteadOf = https://github.com/cursor/plugins.git\n`);

  const { code, all } = computer.bridge(OWN, "install-pstack");
  assert.equal(code, 0, all);
  const own = join(computer.home, ".local/share/pstack");
  assert.ok(existsSync(join(own, "pstack/skills/poteto-mode/SKILL.md")));
  assert.ok(!existsSync(join(own, "another-plugin")), "only the folder that is needed");
  assert.match(computer.bridge(OWN, "install-pstack").out, /already on this computer.+Nothing was changed/);
  assert.match(computer.bridge(OWN, "pstack", "feature").out, /playbooks\/feature\.md/);
});

test("pstack is found where the person's own tool keeps it, and says how to work", (t) => {
  const computer = new Computer(t, { pstack: false });
  assert.match(computer.bridge(OWN, "pstack").err, /pstack is not on this computer\.\nWith the person's yes/);
  computer.addPstack(join(".claude", "plugins", "cache", "cursor-plugins", "pstack", "0.9", "skills"));
  const lead = computer.bridge(OWN, "pstack").out;
  assert.match(lead, /\.claude\/plugins\/cache\/cursor-plugins\/pstack\/0\.9\/skills\/poteto-mode\/SKILL\.md/);
  assert.match(computer.bridge(OWN, "pstack", "bug-fix").out, /worker\.md before anything else[\s\S]+playbooks\/bug-fix\.md[\s\S]+Never merge, deploy or force-push/);
  assert.match(computer.bridge(OWN, "pstack", "verify").out, /You wrote none of this change, and you fix nothing/);
  assert.match(computer.bridge(OWN, "pstack", "cooking").err, /no playbook called cooking/);
});

test("a team.json that can't work says why", (t) => {
  const computer = new Computer(t);
  const company = computer.company({ bots: "openbot", code: "orca" });
  put(join(company.folder, "team.json"), "{ not json");
  assert.match(company.bridge("sweep").err, /is not valid JSON/);
  put(join(company.folder, "team.json"), { company: "acme", tools: { bots: "openbot" }, areas: [{ bot: "x" }], repos: [{}] });
  assert.match(company.bridge("sweep").err, /lacks: tools\.code, chief\.bot, chief\.folder, areas\[0\]\.folder, repos\[0\]\.bot/);
});

test("the scan describes repos and what ties them together", (t) => {
  const computer = new Computer(t);
  const api = computer.repo("acme-api");
  const web = computer.repo("acme-web");
  put(join(api, "openapi.yaml"), "openapi: 3.1.0");
  put(join(web, "package.json"), { name: "acme-web", scripts: { test: "vitest" }, dependencies: { next: "16" } });
  put(join(web, "src/client.ts"), "// generated from acme-api/openapi.yaml");
  put(join(web, ".env"), "TOKEN=do-not-read");
  put(join(web, ".github/workflows/deploy.yml"), "on:\n  push:\n    branches: [main]\njobs:\n  deploy:\n    steps: [{ run: vercel deploy }]\n");
  for (const repo of [api, web]) {
    computer.git(repo, "add", ".");
    computer.git(repo, "commit", "--quiet", "--message=More");
  }
  const { out, all } = computer.bridge(join(SKILL, "scripts/scan-repos.mjs"), join(computer.home, "code"));
  const { repos, links } = JSON.parse(out);
  assert.equal(repos.length, 2, all);
  const [one, two] = ["acme-api", "acme-web"].map((name) => repos.find((repo) => repo.name === name));
  assert.deepEqual(one.contracts, ["openapi.yaml"]);
  assert.deepEqual(two.deployHints.onPush, [".github/workflows/deploy.yml"]);
  assert.equal(two.likelyCommands.test, "npm run test");
  assert.ok(two.stack.includes("Next.js"));
  assert.ok(links.some(({ from, to, files }) => from === "acme-web" && to === "acme-api" && files.includes("src/client.ts")));
  assert.ok(!out.includes("do-not-read"));
});

test("a download of pstack that broke halfway can be run again", (t) => {
  const computer = new Computer(t, { pstack: false });
  computer.addProgram("git", `
if (args[0] === "--version") { say("git version 2.52"); process.exit(0); }
if (args[0] === "clone") { fs.mkdirSync(path.join(args.at(-1), ".git"), { recursive: true }); process.exit(0); }
console.error("fatal: unable to access: the network is down"); process.exit(1);`);
  for (let tries = 0; tries < 2; tries++) assert.match(computer.bridge(OWN, "install-pstack").err, /could not fetch pstack: fatal: unable to access/);
  assert.ok(!existsSync(join(computer.home, ".local/share/pstack")));
});

test("a company folder with two names is still the same folder", (t) => {
  const computer = new Computer(t);
  const company = computer.company({ bots: "openbot", code: "orca" });
  symlinkSync(company.folder, join(computer.home, "link"), "junction");
  assert.match(company.bridge("init", join(computer.home, "link")).err, /This is that copy/);
  assert.ok(existsSync(join(company.at, "bridge.mjs")));
});

test("check names the cause, and a way out for each thing that is missing", (t) => {
  const computer = new Computer(t, { pstack: false });
  const company = computer.company({ bots: "openbot", code: "claude-code" }, { sync: "git" });
  put(join(computer.home, "OpenBot/Agents/agent-1/AGENTS.md"), `I work with pstack.\n\n<${"What passes between this area and another, if the context shows it. ".repeat(3)}>`);
  assert.match(company.check()["chief-acme"].detail, /a blank of the template is left/);
  rmSync(join(computer.home, "OpenBot/Agents"), { recursive: true });
  rmSync(join(company.folder, "marketing"), { recursive: true });
  const { ok, ...rows } = company.check();
  assert.equal(ok, false);
  assert.match(rows["marketing-acme"].detail, /marketing\/area\.md is not there; its instructions can't be checked: the folder of OpenBot's bots was not found/);
  for (const { name, state, wayOut } of Object.values(rows)) if (state === "missing") assert.ok(wayOut, name);
});
