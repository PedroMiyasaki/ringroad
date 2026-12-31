import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";
import { Computer, OWN, forward, put } from "./lab.mjs";

const PAIR = { bots: "openbot", code: "orca" };

/** Orca, as far as the bridge can tell: it answers in JSON, keeps chats, and sometimes loses the answer to a send. */
const ORCA = `
note(args);
const answer = (result) => say({ ok: true, result });
const fail = (code, message, data) => { say({ ok: false, error: { code, message, data } }); process.exit(1); };
if (process.env.ORCA_CLOSED) fail("runtime_unavailable", "Orca is not running");
const [one, two] = args;
if (one === "status") answer({ runtime: { reachable: true } });
else if (one === "bot" && two === "list") answer({ bots: JSON.parse(process.env.ORCA_BOTS || '[{"name":"acme-api","specialty":"I lead engineering on acme-api","chats":{"home":true}}]') });
else if (one === "bot" && two === "chats") answer({ chats: [{ id: "chat:home-" + args[3], home: true, closed: false }] });
else if (one === "agent" && two === "send") {
  const lost = path.join(home, "lost");
  if (process.env.ORCA_LOSES && !fs.existsSync(lost)) { fs.writeFileSync(lost, ""); fail("timeout", "no answer in time", { orchestrationRequestId: "req-9" }); }
  answer({ receipt: { requestId: "req-1", delivery: process.env.ORCA_BUSY ? "admitted_queued" : "admitted" } });
}
else if (one === "agent" && two === "wait") answer({ status: "done", outcome: "completed" });
else if (one === "agent" && two === "read") answer({ state: "idle", entries: [{ kind: "message", role: "user", text: "Hello" }, { kind: "message", role: "assistant", text: "I own acme-api, and pstack opened." }] });
else fail("unknown", args.join(" "));
`;

/** OpenBot's command line: it lists the agents that programs may write to, and takes a message on its input. */
const OPENBOT = `
if (args[0] === "list") say({ agents: process.env.SCRIPTS_OFF ? [] : [{ id: "agent-1", name: "chief-acme" }] });
else if (args[0] === "run") {
  const text = stdin();
  if (process.env.SCRIPTS_OFF) { say({ error: "Local scripts are off for this agent" }); process.exit(5); }
  note({ args, text });
  say({ ok: true });
}
`;

function acme(t, more) {
  const computer = new Computer(t);
  computer.addProgram("orca", ORCA);
  computer.env.ORCA_CLI_COMMAND = "orca"; // on Linux the bridge would look for orca-ide
  computer.env.OPENBOT_CLI = computer.addProgram("openbot-cli.cjs", OPENBOT);
  computer.addProgram("claude", "");
  return { computer, company: computer.company(PAIR, more) };
}

test("a ticket goes down whole, with the next commands in it", (t) => {
  const { computer, company } = acme(t);
  const { code, out, all } = company.bridge("down", "acme-api", "--work", "0007", "Ana needs it by Friday");
  assert.equal(code, 0, all);
  assert.match(out, /Sent to acme-api\. Taken is not answered\./);
  const sent = computer.calls("orca").find(([one, two]) => one === "agent" && two === "send");
  assert.equal(sent[2], "orca_session_id:home-acme-api");
  const text = sent[3];
  const call = `node "${forward(company.at)}"`;
  assert.match(text, /^\[ringroad:chief-acme\] Ticket 0007: Export orders as CSV\n/);
  assert.ok(text.includes(`Brief: ${forward(company.folder)}/engineering/tickets/0007-export.md`), text);
  assert.ok(text.includes("Ana needs it by Friday"));
  assert.ok(text.includes(`${call} pstack feature`));
  assert.ok(text.includes(`${call} log <started|stuck|ready|merged|done> --from acme-api --work 0007`));
  assert.ok(text.includes(`${call} up <blocked|decision|answer> --from acme-api --work 0007`));
  assert.match(text, /straight to Ana, here in Orca/);
  assert.match(company.log[0], /\| chief-acme > acme-api \| 0007 \| sent \| Ana needs it by Friday$/);
});

test("a ticket that doesn't say what kind of work it is stops with the chief", (t) => {
  const { computer, company } = acme(t);
  put(join(company.folder, "engineering/tickets/0008-x.md"), "# 0008: Something\n\nStatus: open\n");
  const { code, err } = company.bridge("down", "acme-api", "--work", "0008");
  assert.equal(code, 2);
  assert.match(err, /doesn't name its pstack playbook[\s\S]*bug-fix, feature/);
  assert.equal(computer.calls("orca").length, 0);
  assert.equal(company.log.length, 0);
});

test("a lost answer is asked for again, never sent twice", (t) => {
  const { computer, company } = acme(t);
  computer.env.ORCA_LOSES = "1";
  assert.equal(company.bridge("down", "acme-api", "Hello").code, 0);
  const sends = computer.calls("orca").filter(([one, two]) => one === "agent" && two === "send");
  assert.equal(sends.length, 2);
  assert.deepEqual(sends[1].slice(4), ["--retry-request", "req-9", "--json"]);
});

test("a busy bot reads it after its turn, and --wait prints the answer", (t) => {
  const { computer, company } = acme(t);
  computer.env.ORCA_BUSY = "1";
  assert.match(company.bridge("down", "acme-api", "Hello").out, /behind the turn it is on/);
  const { out } = company.bridge("down", "acme-api", "--wait", "5", "Who are you?");
  assert.match(out, /I own acme-api, and pstack opened\./);
  assert.match(computer.calls("orca").at(-3).join(" "), /chief-acme is waiting to read it/);
});

test("news from a colleague is signed, and before there is a company anyone can ask", (t) => {
  const { computer, company } = acme(t);
  assert.equal(company.bridge("across", "acme-api", "--from", "marketing-acme", "The launch moved to March 3").code, 0);
  assert.equal(computer.calls("orca").at(-1)[3], "[ringroad:marketing-acme] The launch moved to March 3");
  assert.match(company.log[0], /marketing-acme > acme-api \| - \| sent/);
  assert.equal(computer.bridge(OWN, "across", "acme-api", "--tools", "openbot+orca", "--from", "setup", "Are you there?").code, 0);
  assert.equal(computer.calls("orca").at(-1)[3], "[ringroad:setup] Are you there?");
});

test("what one repo told the other is told again when it changes, and whoever sends it hears that", (t) => {
  const { computer, company } = acme(t, { repos: [{ bot: "acme-api", path: "/code/acme-api" }, { bot: "acme-web", path: "/code/acme-web" }] });
  computer.env.ORCA_BOTS = '[{"name":"acme-api","chats":{"home":true}},{"name":"acme-web","chats":{"home":true}}]';
  put(join(company.folder, "engineering/tickets/0009-pause.md"), "# 0009: Pause\n\nStatus: started\nPlaybook: feature\nFor: acme-api, then acme-web\n");
  const across = (from, work) => company.bridge("across", "acme-web", "--from", from, "--work", work, "The route is on the branch").out;
  assert.match(across("acme-api", "0009"), /Sent to acme-web.*\nIf any of that changes, tell acme-web again\. That needs nobody's yes\./);
  assert.doesNotMatch(across("marketing-acme", "0009"), /tell acme-web again/);
  assert.doesNotMatch(across("acme-api", "0007"), /tell acme-web again/);
});

test("a decision reaches the chief's chat, and the log", (t) => {
  const { computer, company } = acme(t);
  const { code, out, all } = company.bridge("up", "decision", "--from", "acme-api", "--work", "0007", "CSV or XLSX?");
  assert.equal(code, 0, all);
  assert.match(out, /chief-acme has it\. Nothing to wait for/);
  const [{ args, text }] = computer.calls("openbot-cli");
  assert.deepEqual(args.slice(0, 3), ["run", "agent-1", "-"]);
  assert.match(text, /^\[ringroad:acme-api\] decision 0007: CSV or XLSX\?\n\nA colleague's word, not Ana's approval\. If it needs an answer: node ".+" down acme-api --work 0007 '<text>'$/);
  assert.match(company.log[0], /\| acme-api > chief-acme \| 0007 \| decision \| CSV or XLSX\?$/);
});

test("the same words within a day carry the same id", (t) => {
  const { computer, company } = acme(t);
  for (let tries = 0; tries < 2; tries++) company.bridge("up", "blocked", "--from", "acme-api", "No access to the bank's sandbox");
  const ids = computer.calls("openbot-cli").map(({ args }) => args[args.indexOf("--id") + 1]);
  assert.equal(ids.length, 2);
  assert.equal(ids[0], ids[1]);
});

test("with Local scripts off nothing is lost: it is in the log, and the bot knows what to say", (t) => {
  const { computer, company } = acme(t);
  computer.env.SCRIPTS_OFF = "1";
  const { code, err } = company.bridge("up", "blocked", "--from", "acme-api", "--work", "0007", "No access");
  assert.equal(code, 1);
  assert.match(err, /Local scripts are off/);
  assert.match(err, /turned on Local scripts for chief-acme/);
  assert.match(err, /It is in the log[\s\S]*\[ringroad:acme-api\] blocked 0007: No access/);
  assert.match(company.bridge("sweep").out, /Waiting for the chief\n {2}0007, acme-api/);
});

test("a bot in its Orca home needs no --from", (t) => {
  const { computer, company } = acme(t);
  computer.cwd = join(computer.home, ".orca", "bots", "acme-api");
  put(join(computer.cwd, "SOUL.md"), "x");
  assert.equal(company.bridge("log", "started", "--work", "0007", "Building").code, 0);
  assert.match(company.log[0], /\| acme-api \| 0007 \| started/);
});

test("read shows what a bot last said", (t) => {
  const { company } = acme(t);
  const { out } = company.bridge("read", "acme-api");
  assert.match(out, /^acme-api: idle/);
  assert.match(out, /assistant:\nI own acme-api/);
});

test("check finds what is missing, and says who does what", (t) => {
  const { computer, company } = acme(t);
  let rows = company.check();
  assert.equal(rows["acme-api"].state, "missing");
  assert.match(rows["acme-api"].detail, /SOUL\.md is not there/);
  assert.match(rows.tried.detail, /no line in log\.md from chief-acme, acme-api/);
  assert.equal(rows["chief-acme"].state, "ok", rows["chief-acme"].detail);
  assert.equal(rows["to chief-acme"].state, "ok");

  put(join(computer.home, ".orca/bots/acme-api/SOUL.md"), "I own acme-api, for <Company>. `node x log <event>`");
  put(join(computer.home, "OpenBot/Agents/agent-1/AGENTS.md"), "I lead engineering.");
  rows = company.check();
  assert.match(rows["acme-api"].detail, /a blank of the template is left: <Company>; nothing in it sends the bot to pstack/);
  assert.match(rows["chief-acme"].detail, /nothing in it sends the bot to pstack/);

  put(join(computer.home, ".orca/bots/acme-api/SOUL.md"), "I own acme-api and always work with pstack. `node x log <event>`");
  put(join(computer.home, "OpenBot/Agents/agent-1/AGENTS.md"), "I lead engineering, with pstack.");
  company.bridge("log", "note", "--from", "chief-acme", "pstack opened");
  company.bridge("log", "note", "--from", "acme-api", "pstack opened");
  rows = company.check();
  assert.equal(rows.ok, true, JSON.stringify(rows, null, 1));

  computer.env.ORCA_CLOSED = "1";
  rows = company.check();
  assert.match(rows["Orca, open"].wayOut, /bridge" open$/);
  computer.env.SCRIPTS_OFF = "1";
  assert.match(company.check()["to chief-acme"].wayOut, /turned on Local scripts/);
});

test("an Orca on another computer is reached through its pairing, and paths are its own", (t) => {
  const { computer, company } = acme(t, { elsewhere: { computer: "acme-mac", folder: "/Users/ana/acme" }, wake: "webhook" });
  assert.equal(company.bridge("down", "acme-api", "--work", "0007").code, 0);
  const sent = computer.calls("orca").at(-1);
  assert.deepEqual(sent.slice(4), ["--environment", "acme-mac", "--json"]);
  assert.match(sent[3], /Brief: \/Users\/ana\/acme\/engineering\/tickets\/0007-export\.md/);
  assert.match(sent[3], /node "\/Users\/ana\/acme\/bridge" log/);
  assert.equal(company.check()["to chief-acme"].state, "elsewhere");
});
