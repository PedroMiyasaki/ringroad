import assert from "node:assert/strict";
import { mkdirSync, renameSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { Computer, forward, put } from "./lab.mjs";

/** The company folder on two computers, through a private repo: `here` has the bots, `there` has the code. */
function pair(t) {
  const computer = new Computer(t);
  put(join(computer.home, "gitconfig"), "[user]\n\tname = ana\n\temail = ana@acme.test\n[init]\n\tdefaultBranch = main\n");
  const here = computer.company({ bots: "grok-bot", code: "claude-code" }, { wake: "log" });
  const hub = join(computer.home, "hub.git");
  const other = join(computer.home, "other computer", "acme");
  here.configure({ sync: "git", elsewhere: { computer: "acme-mac", folder: forward(other) } });
  mkdirSync(hub);
  computer.git(hub, "init", "--quiet", "--bare");
  computer.git(here.folder, "init", "--quiet");
  computer.git(here.folder, "add", ".");
  computer.git(here.folder, "commit", "--quiet", "--message=Acme");
  computer.git(here.folder, "remote", "add", "origin", hub);
  computer.git(here.folder, "push", "--quiet", "--set-upstream", "origin", "HEAD");
  mkdirSync(join(computer.home, "other computer"));
  computer.git(computer.home, "clone", "--quiet", hub, other);
  return { computer, here, there: here.sameAt(other) };
}

test("what one computer writes, the other reads, and the ticket follows", (t) => {
  const { here, there } = pair(t);
  assert.equal(there.bridge("log", "started", "--from", "acme-api", "--work", "0007", "building").code, 0);
  assert.equal(here.bridge("log", "note", "--from", "marketing-acme", "the launch is in March").code, 0);
  assert.equal(there.bridge("log", "ready", "--from", "acme-api", "--work", "0007", "pull/31").code, 0);
  assert.match(here.bridge("sweep", "--all").out, /Nothing stopped/);
  assert.equal(here.log.length, 3);
  assert.match(here.read("engineering/tickets/0007-export.md"), /^Status: ready$/m);
});

test("lines written at the same time on both sides are all kept", (t) => {
  const { computer, here, there } = pair(t);
  // Both commit before either has seen the other: the slower one has to bring the other's line in, and send again.
  put(join(here.folder, "log.md"), "# Log: acme\n\n- 2027-03-04 10:00 | marketing-acme | - | note | from here\n");
  computer.git(here.folder, "add", ".");
  computer.git(here.folder, "commit", "--quiet", "--message=here");
  assert.equal(there.bridge("log", "note", "--from", "acme-api", "from there").code, 0);
  assert.equal(here.bridge("sync").code, 0);
  assert.equal(there.bridge("sync").code, 0);
  for (const side of [here, there]) {
    assert.equal(side.log.length, 2, side.read("log.md"));
    assert.doesNotMatch(side.read("log.md"), /<<<<|>>>>/);
  }
});

test("two versions of the same line of a sheet stop with the name of the file, and break nothing", (t) => {
  const { computer, here, there } = pair(t);
  put(join(here.folder, "marketing/area.md"), "# Marketing, Acme\n\nThe launch is in March\n");
  assert.equal(here.bridge("sync").code, 0);
  put(join(there.folder, "marketing/area.md"), "# Marketing, Acme\n\nThe launch is in May\n");
  computer.git(there.folder, "commit", "--quiet", "--all", "--message=there");
  const { code, err } = there.bridge("sync");
  assert.equal(code, 1);
  assert.match(err, /Two computers changed the same lines of marketing\/area\.md/);
  assert.match(there.read("marketing/area.md"), /May/);
  assert.equal(computer.git(there.folder, "status", "--porcelain"), "");
});

test("from the bots' side, work goes out with the paths of the other side", (t) => {
  const { here, there } = pair(t);
  const { code, out } = here.bridge("down", "acme-api", "--work", "0007");
  assert.equal(code, 0);
  assert.match(out, /can't start a session of Claude Code from here/);
  assert.ok(out.includes(`Brief: ${forward(there.folder)}/engineering/tickets/0007-export.md`), out);
  assert.equal(there.check()["shared folder"].state, "ok");
});

test("check says what stops a folder from being shared", (t) => {
  const computer = new Computer(t);
  const company = computer.company({ bots: "grok-bot", code: "claude-code" }, { wake: "log", sync: "git" });
  assert.match(company.check()["shared folder"].detail, /is not a git repo of its own/);
});

test("an edit that clashes stops the same way before it was committed, and leaves no marks in the file", (t) => {
  const { computer, here, there } = pair(t);
  put(join(here.folder, "marketing/area.md"), "# Marketing, Acme\n\nThe launch is in March\n");
  assert.equal(here.bridge("sync").code, 0);
  put(join(there.folder, "marketing/area.md"), "# Marketing, Acme\n\nThe launch is in May\n");
  assert.match(there.bridge("sync").err, /Two computers changed the same lines of marketing\/area\.md/);
  assert.equal(there.read("marketing/area.md"), "# Marketing, Acme\n\nThe launch is in May\n");
  assert.doesNotMatch(computer.git(join(computer.home, "hub.git"), "show", "HEAD:marketing/area.md"), /<<<<|May/);
});

test("without a connection the line is written here, and goes out later", (t) => {
  const { computer, here, there } = pair(t);
  renameSync(join(computer.home, "hub.git"), join(computer.home, "gone.git"));
  const { code, err } = there.bridge("up", "blocked", "--from", "acme-api", "--work", "0007", "the test database is gone");
  assert.equal(code, 1);
  assert.match(err, /in the log on this computer, so don't write it again\. The other one hasn't got it yet: git couldn't/);
  assert.equal(there.log.length, 1);
  renameSync(join(computer.home, "gone.git"), join(computer.home, "hub.git"));
  assert.equal(there.bridge("log", "note", "--from", "acme-api", "back again").code, 0);
  assert.match(here.bridge("sweep").out, /Waiting for the chief\n {2}0007, acme-api.*the test database is gone/);
});

test("a ticket is sent out before the message that points to it, and the message says to fetch it", (t) => {
  const { computer, here, there } = pair(t);
  put(join(here.folder, "engineering/tickets/0011-new.md"), "# 0011: New\n\nStatus: open\nPlaybook: feature\n");
  const { out } = here.bridge("down", "acme-api", "--work", "0011");
  assert.match(out, /written on another computer\. To bring it to yours, first run: node ".+other computer\/acme\/bridge" sync\nBrief: /);
  assert.ok(computer.git(join(computer.home, "hub.git"), "log", "--format=%s").includes("chief-acme > acme-api: 0011"));
  assert.equal(there.bridge("sync").code, 0);
  assert.match(there.read("engineering/tickets/0011-new.md"), /# 0011: New/);
});

test("the bots of one computer take turns", async (t) => {
  const { computer, here, there } = pair(t);
  const all = await Promise.all([1, 2, 3, 4].map((one) => computer.bridgeMeanwhile(here.at, "log", "note", "--from", "marketing-acme", `line ${one}`)));
  assert.deepEqual(all.map(({ code }) => code), [0, 0, 0, 0], all.map((one) => one.all).join("\n"));
  assert.equal(there.bridge("sync").code, 0);
  assert.equal(there.log.length, 4);
});

test("looking writes nothing: not here, and not on the other computer", (t) => {
  const { computer, here } = pair(t);
  here.bridge("log", "stuck", "--from", "acme-api", "--work", "0007", "gone");
  const before = computer.git(join(computer.home, "hub.git"), "rev-parse", "HEAD");
  for (const how of [["sweep", "--all"], ["sweep"], ["check"]]) here.bridge(...how);
  assert.equal(computer.git(join(computer.home, "hub.git"), "rev-parse", "HEAD"), before);
  assert.equal(computer.git(here.folder, "status", "--porcelain"), "");
});
