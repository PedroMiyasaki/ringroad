import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { Computer, forward, put, until } from "./lab.mjs";

// The four command lines, as far as the bridge can tell. Each remembers its sessions in a file, answers with what it was
// told, and takes as long as SLOW says. A message with BREAK in it fails in the middle, and one with REFUSE isn't taken.
const COMMON = `
const file = path.join(home, "sessions.json");
const all = () => fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
const keep = (id, session) => fs.writeFileSync(file, JSON.stringify({ ...all(), [id]: session }));
const after = (name) => args[args.indexOf(name) + 1];
const wait = () => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, Number(process.env.SLOW || 0));
const refuse = (text) => { if (text.includes("REFUSE")) { console.error("the plan's limit was reached"); process.exit(1); } };
const known = (id) => { if (!all()[id]) { console.error("no session " + id); process.exit(1); } };
`;
const PROGRAMS = {
  codex: `${COMMON}
if (args[0] === "login") process.exit(process.env.SIGNED_OUT ? 1 : 0);
if (args[0] === "--version") { say("codex-cli 0.180.0"); process.exit(0); }
const text = stdin(); note({ args, text, cwd }); refuse(text);
const again = args.includes("resume"); const id = again ? after("resume") : "thread-" + Object.keys(all()).length;
if (again) known(id);
say({ type: "thread.started", thread_id: id }); say({ type: "turn.started" });
if (process.env.SIGNED_OUT) { say({ type: "item.completed", item: { type: "error", message: "a warning" } }); say({ type: "turn.failed", error: { message: "Not logged in" } }); process.exit(1); }
keep(id, [...(all()[id] || []), text]);
say({ type: "item.started", item: { type: "command_execution" } }); wait();
if (text.includes("BREAK")) { say({ type: "turn.failed", error: { message: "usage limit reached" } }); process.exit(1); }
fs.writeFileSync(after("-o"), "codex heard " + all()[id].length);
say({ type: "turn.completed" });`,
  grok: `${COMMON}
if (args[0] === "--version") { say("grok 1.0.122"); process.exit(0); }
const text = fs.readFileSync(after("--prompt-file"), "utf8"); note({ args, text, cwd }); refuse(text);
say({ type: "available_commands", tools: [], commands: [] });
if (process.env.SIGNED_OUT) { say({ type: "error", message: "Not signed in." }); process.exit(1); }
const again = args.includes("--resume"); const id = after(again ? "--resume" : "--session-id");
if (again) known(id);
keep(id, [...(all()[id] || []), text]);
say({ type: "text", data: "Let me look." }); say({ type: "tool_call", toolName: "read_file" }); wait();
if (text.includes("BREAK")) { say({ type: "error", message: "usage limit reached" }); process.exit(1); }
say({ type: "text", data: "grok heard " }); say({ type: "text", data: String(all()[id].length) }); say({ type: "end", stopReason: "end_turn", sessionId: id });`,
  // Any command but `run` wakes the shared server, unless it asks for a private one.
  opencode: `${COMMON}
if (args[0] !== "run" && !args.includes("--standalone")) note({ args, shared: true });
if (args[0] === "models") { if (!process.env.SIGNED_OUT) say("claude-agent/opus\\nopenai/gpt-6.2-sol"); process.exit(0); }
const text = stdin(); note({ args, text, cwd }); refuse(text);
if (process.env.SIGNED_OUT) { console.error("no model is connected"); process.exit(1); }
const again = args.includes("--session"); const id = again ? after("--session") : "ses_" + Object.keys(all()).length;
if (again) known(id);
keep(id, [...(all()[id] || []), text]);
say({ type: "step_start", sessionID: id, part: {} }); wait();
if (text.includes("BREAK")) { say({ type: "error", sessionID: id, error: { name: "APIError", data: { message: "usage limit reached" } } }); process.exit(1); }
say({ type: "text", sessionID: id, part: { type: "text", text: "opencode heard " + all()[id].length } });`,
  // Claude Code's sessions go on by themselves, so this one keeps when each turn ends, and answers with what it is asked.
  // Each has a process that stays between turns and, as in the real one, outlives `stop` by a moment. Whoever resumes the
  // session before that gets a copy of it.
  claude: `${COMMON}
const now = Date.now();
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
if (args[0] === "--version") { say("2.1.358 (Claude Code)"); process.exit(0); }
if (args[0] === "auth") { say({ loggedIn: !process.env.SIGNED_OUT }); process.exit(0); }
if (args[0] === "agents") { say(Object.entries(all()).map(([sessionId, s]) => ({ id: sessionId.slice(0, 8), sessionId, cwd, state: now < s.until ? "working" : s.failed ? "failed" : "done", ...(s.stopped ? {} : { pid: s.pid }) }))); process.exit(0); }
if (args[0] === "stop") { const id = Object.keys(all()).find((one) => one.startsWith(args[1])); keep(id, { ...all()[id], stopped: true }); process.exit(0); }
const text = args.at(-1); note({ args, text, cwd }); refuse(text);
if (process.env.SIGNED_OUT) { console.error("Workspace not trusted. Run \`claude\` in " + cwd + " once and accept the trust prompt, then retry."); process.exit(1); }
const again = args.includes("--resume"); let id = again ? after("--resume") : "0000000" + Object.keys(all()).length + "-aaaa";
if (again) { known(id); if (alive(all()[id].pid) || args.length > 4) { console.error("note: this started a copy"); id = "copy0000-aaaa"; } }
const heard = [...(all()[id]?.heard || []), text];
const turns = Object.values(all()).reduce((sum, s) => sum + s.heard.length, 0); const pid = Number((process.env.PIDS || "").split(",")[turns]);
keep(id, { heard, until: now + Number(process.env.SLOW || 0), failed: text.includes("BREAK"), pid });
const file2 = path.join(home, ".claude", "projects", "x", id + ".jsonl"); fs.mkdirSync(path.dirname(file2), { recursive: true });
fs.appendFileSync(file2, JSON.stringify({ type: "assistant", message: { content: [{ type: "text", text: text.includes("BREAK") ? "usage limit reached" : "claude heard " + heard.length }] } }) + "\\n" + JSON.stringify({ type: "system" }) + "\\n");
say("backgrounded · " + id.slice(0, 8) + " · x");`,
};

const TOOLS = [["claude-code", "claude", "Claude Code"], ["codex", "codex", "Codex"], ["grok-build", "grok", "Grok Build"], ["opencode", "opencode", "OpenCode"]];

/** One for each turn of a Claude Code session: it goes away a moment after its session was stopped. */
function processes(t, sessions) {
  const life = `setInterval(() => { try { const all = JSON.parse(require("node:fs").readFileSync(process.argv[1], "utf8")); if (Object.values(all).some((s) => s.stopped && s.pid === process.pid)) setTimeout(process.exit, 800); } catch {} }, 50)`;
  const all = [1, 2, 3].map(() => spawn(process.execPath, ["-e", life, sessions], { stdio: "ignore", windowsHide: true }));
  t.after(() => all.forEach((one) => one.kill()));
  return all.map(({ pid }) => pid);
}

function acme(t, tool, more) {
  const [name, program] = TOOLS.find(([one]) => one === tool);
  const computer = new Computer(t);
  computer.addProgram(program, PROGRAMS[program]);
  computer.repo("acme-api");
  if (program === "claude") computer.env.PIDS = processes(t, join(computer.home, "sessions.json")).join();
  return { computer, program, company: computer.company({ bots: "grok-bot", code: name }, { wake: "log", ...more }) };
}

for (const [tool, , title] of TOOLS) {
  test(`${title}: one piece of work, one session, however many messages`, async (t) => {
    const { computer, company, program } = acme(t, tool, { run: { model: "some/model", effort: "high" } });
    const first = company.bridge("down", "acme-api", "--work", "0007", "--wait", "40");
    assert.equal(first.code, 0, first.all);
    assert.match(first.out, /heard 1/);
    // Without blocking this process, which started the ones that stand for Claude Code's sessions. On Linux and macOS a
    // process that ended still counts as alive until the one that started it looks, and a blocked one doesn't look.
    const second = await computer.bridgeMeanwhile(company.at, "down", "acme-api", "--work", "0007", "--wait", "40", "One more thing: with a header row");
    assert.match(second.all, /heard 2/);

    const [one, two] = computer.calls(program);
    assert.match(one.text, /^You are acme-api\. Before anything else, read .+\/engineering\/repos\/acme-api\.md/);
    assert.match(one.text, /\[ringroad:chief-acme\] Ticket 0007: Export orders as CSV\nBrief: /);
    assert.doesNotMatch(two.text, /You are acme-api/);
    assert.equal(forward(one.cwd).toLowerCase(), company.config.repos[0].path.toLowerCase());
    assert.ok(one.args.some((arg) => arg.startsWith("some/model")), one.args.join(" "));
    assert.ok(!JSON.stringify([one.args, two.args]).match(/yolo|dangerously|always-approve/i));
    assert.equal(company.log.filter((line) => line.includes("| sent |")).length, 2);
    assert.match(company.bridge("read", "acme-api").out, /^acme-api, 0007: between turns\. To open it: \w+ /);
  });

  test(`${title}: a message in the middle of a turn waits for its end`, async (t) => {
    const { computer, company, program } = acme(t, tool);
    computer.env.SLOW = "3000";
    assert.equal(company.bridge("down", "acme-api", "--work", "0007").code, 0);
    const { out } = company.bridge("down", "acme-api", "--work", "0007", "Also in XLSX");
    assert.match(out, /behind the turn it is on/);
    await until(() => computer.calls(program).length === 2, "the second turn");
    await until(() => /between turns/.test(company.bridge("read", "acme-api").out), "its end");
    assert.match(company.bridge("read", "acme-api", "--work", "0007").out, /heard 2/);
  });

  test(`${title}: what isn't taken is said at once, and isn't in the log`, (t) => {
    const { computer, company } = acme(t, tool);
    computer.env.SIGNED_OUT = "1";
    const { code, err } = company.bridge("down", "acme-api", "--work", "0007");
    assert.equal(code, 1);
    assert.match(err, /didn't take it: .*(not logged in|not signed in|no model is connected|Workspace not trusted)/i);
    assert.equal(company.log.length, 0);
  });

  test(`${title}: a session that breaks later leaves a line, because nobody is looking any more`, async (t) => {
    const { computer, company } = acme(t, tool);
    computer.env.SLOW = "1500";
    company.bridge("down", "acme-api", "--work", "0007", "BREAK");
    await until(() => company.log.some((line) => line.includes("| stuck |")), "the line");
    assert.match(company.log.at(-1), /\| acme-api \| 0007 \| stuck \| its session in .+ ended with an error: .*usage limit reached/);
    assert.match(company.bridge("sweep").out, /Stuck\n {2}0007, acme-api/);
  });
}

for (const [tool, , title] of TOOLS) {
  test(`${title}: a message that waited and then wasn't taken leaves a line`, async (t) => {
    const { computer, company } = acme(t, tool);
    computer.env.SLOW = "2500";
    assert.equal(company.bridge("down", "acme-api", "--work", "0007").code, 0);
    assert.match(company.bridge("down", "acme-api", "--work", "0007", "REFUSE this one").out, /behind the turn it is on/);
    await until(() => company.log.some((line) => line.includes("| stuck |")), "the line");
    assert.match(company.log.at(-1), /ended with an error: .*the plan's limit was reached/);
  });
}

test("nothing wakes OpenCode's shared server, which would make a second copy of a bot at work", (t) => {
  const { computer, company, program } = acme(t, "opencode");
  assert.match(company.bridge("check").out, /OpenCode/);
  company.bridge("down", "acme-api", "--work", "0007", "--wait", "40");
  assert.match(company.bridge("read", "acme-api").out, /To open it: opencode --standalone --session ses_0/);
  assert.deepEqual(computer.calls(program).filter(({ shared }) => shared), []);
});

test("work without a ticket is closed by the log, and then no longer in the way", (t) => {
  const { company } = acme(t, "opencode");
  company.bridge("down", "acme-api", "--work", "fix-typo", "--wait", "40", "There is a typo in the README");
  assert.match(company.bridge("down", "acme-api", "What is open?").err, /a session for each piece of work: fix-typo/);
  company.bridge("log", "done", "--from", "acme-api", "--work", "fix-typo", "fixed");
  assert.equal(company.bridge("down", "acme-api", "--wait", "40", "What is open?").code, 0);
});

test("two pieces of work are two sessions, and a message has to say which", (t) => {
  const { computer, company, program } = acme(t, "opencode");
  put(join(company.folder, "engineering/tickets/0009-y.md"), "# 0009: Faster search\n\nStatus: open\nPlaybook: refactoring\n");
  company.bridge("down", "acme-api", "--work", "0007", "--wait", "40");
  company.bridge("down", "acme-api", "--work", "0009", "--wait", "40");
  assert.equal(new Set(computer.calls(program).map(({ args }) => args.find((arg) => arg.startsWith("--worktree")))).size, 2);
  const { code, err } = company.bridge("across", "acme-api", "--from", "marketing-acme", "The launch moved");
  assert.equal(code, 2);
  assert.match(err, /a session for each piece of work: (0009, 0007|0007, 0009)\. Which one/);
  assert.equal(company.bridge("across", "acme-api", "--from", "marketing-acme", "--work", "0009", "--wait", "40", "The launch moved").code, 0);
  assert.equal(computer.calls(program).at(-1).text, "[ringroad:marketing-acme] The launch moved");
  assert.equal(computer.calls(program).at(-1).args.includes("--session"), true);
});

test("two people writing at once don't start two sessions", async (t) => {
  const { computer, company, program } = acme(t, "opencode");
  computer.env.SLOW = "1000";
  const send = (text) => computer.bridgeMeanwhile(company.at, "down", "acme-api", "--work", "0007", text);
  for (const { code, all } of await Promise.all([send("one"), send("two"), send("three")])) assert.equal(code, 0, all);
  await until(() => computer.calls(program).length === 3, "all three turns");
  assert.equal(computer.calls(program).filter(({ args }) => args.includes("--session")).length, 2);
  await until(() => !existsSync(join(company.at, "state", "acme-api", "0007", "keeper.pid")), "the keeper to go");
  assert.deepEqual(readdirSync(join(company.at, "state", "acme-api", "0007", "inbox")), []);
});

test("where the bridge can't start a session, it writes the message for whoever can", (t) => {
  const computer = new Computer(t);
  const company = computer.company({ bots: "chatgpt-dots", code: "codex" }, { wake: "log", start: "chief" });
  const { code, out } = company.bridge("down", "acme-api", "--work", "0007");
  assert.equal(code, 0);
  assert.match(out, /can't start a session of codex from here\. Give it this, with a tool of your own:/);
  assert.match(out, /pstack feature/);
  assert.match(company.log[0], /chief-acme > acme-api \| 0007 \| sent/);

  company.configure({ elsewhere: { computer: "Codex cloud" } });
  const cloud = company.bridge("down", "acme-api", "--work", "0007").out;
  assert.match(cloud, /# 0007: Export orders as CSV/);
  assert.match(cloud, /You can't open the company's folder from there/);
  assert.doesNotMatch(cloud, /node "/);
  const [, words] = cloud.match(/one line for its log, which I write: (\w+ or \w+), then/);
  for (const word of words.split(" or ")) assert.equal(company.bridge("log", word, "--from", "acme-api", "--work", "0007", "from the cloud").code, 0, word);
});

test("check asks the coding tool who is signed in", (t) => {
  for (const [tool, , title] of TOOLS) {
    const { computer, company } = acme(t, tool);
    assert.equal(company.check()[title].state, "ok", title);
    assert.match(company.check()["acme-api"].detail, /owns .+acme-api, and its instructions are there/);
    computer.env.SIGNED_OUT = "1";
    if (tool !== "grok-build") assert.equal(company.check()[title].state, "missing", title);
  }
});
