import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";
import { Computer, put } from "./lab.mjs";

const PAIR = { bots: "grok-bot", code: "claude-code" };
const daysAgo = (count) => new Date(Date.now() - count * 86_400_000).toISOString().slice(0, 10);

test("a line in the log wakes nobody, and the ticket's status follows it", (t) => {
  const acme = new Computer(t).company(PAIR);
  const { code, out } = acme.bridge("log", "started", "--from", "acme-api", "--work", "0007", "Building the export");
  assert.equal(code, 0);
  assert.match(out, /Nobody was woken\. The ticket says started now/);
  assert.match(acme.log[0], /^- \d{4}-\d\d-\d\d \d\d:\d\d \| acme-api \| 0007 \| started \| Building the export$/);
  assert.match(acme.read("engineering/tickets/0007-export.md"), /^Status: started$/m);
});

test("a note doesn't move the ticket, and a translated label still does", (t) => {
  const acme = new Computer(t).company(PAIR);
  put(join(acme.folder, "engineering/tickets/0008-outro.md"), "# 0008: Outro\n\n**Situação:** `open`\n**Roteiro:** `bug-fix`\n");
  acme.bridge("log", "note", "--from", "acme-api", "--work", "0008", "vi um detalhe");
  assert.match(acme.read("engineering/tickets/0008-outro.md"), /\*\*Situação:\*\* `open`/);
  acme.bridge("log", "ready", "--from", "acme-api", "--work", "0008", "https://x.test/pull/3");
  assert.match(acme.read("engineering/tickets/0008-outro.md"), /\*\*Situação:\*\* `ready`/);
});

test("the log refuses what would hide work from the sweep", (t) => {
  const acme = new Computer(t).company(PAIR);
  assert.match(acme.bridge("log", "finished", "--from", "acme-api", "x").err, /Start with what happened: started, stuck, ready/);
  assert.match(acme.bridge("log", "ready", "--from", "acme-app", "x").err, /Nobody here is called acme-app. There are: chief-acme, marketing-acme, acme-api, Ana/);
  assert.match(acme.bridge("log", "ready", "--from", "acme-api", "x".repeat(501)).err, /One line, up to 500 characters/);
  assert.equal(acme.log.length, 0);
});

test("finished work doesn't climb to the chief", (t) => {
  const acme = new Computer(t).company(PAIR, { wake: "log" });
  const { code, err } = acme.bridge("up", "ready", "--from", "acme-api", "--work", "0007", "all done");
  assert.equal(code, 2);
  assert.match(err, /What is ready doesn't pass through chief-acme/);
  assert.match(err, /log ready --from acme-api --work 0007/);
  assert.match(err, /straight to Ana/);
});

test("the sweep brings up what stopped, once", (t) => {
  const acme = new Computer(t).company(PAIR, { wake: "log", quietDays: 1 });
  put(join(acme.folder, "log.md"), `# Log: acme\n\n- ${daysAgo(9)} 10:00 | chief-acme > acme-api | 0007 | sent | Export\n- ${daysAgo(9)} 10:05 | acme-api | 0007 | started | Building\n`);
  put(join(acme.folder, "engineering/tickets/0007-export.md"), "# 0007: Export\n\nStatus: started\nPlaybook: feature\n");
  const first = acme.bridge("sweep", "--gate");
  assert.match(first.out, /Started, and then no news\n {2}0007, acme-api/);
  assert.match(first.out, /\{"wakeAgent":true\}\s*$/);
  const second = acme.bridge("sweep", "--gate");
  assert.match(second.out, /Nothing stopped\./);
  assert.match(second.out, /\{"wakeAgent":false\}\s*$/);
  assert.match(acme.bridge("sweep", "--all").out, /already brought up on/);
});

test("what is moving is left alone", (t) => {
  const acme = new Computer(t).company(PAIR, { wake: "log" });
  acme.bridge("log", "started", "--from", "acme-api", "--work", "0007", "Building");
  assert.match(acme.bridge("sweep").out, /^Nothing stopped\.\s*$/);
});

test("stuck is brought up the same day", (t) => {
  const acme = new Computer(t).company(PAIR, { wake: "log" });
  acme.bridge("log", "stuck", "--from", "acme-api", "--work", "0007", "the test database is gone");
  assert.match(acme.bridge("sweep").out, /Stuck\n {2}0007, acme-api/);
});

test("a question stays open until the chief writes back, or the work moves on", (t) => {
  const computer = new Computer(t);
  const acme = computer.company(PAIR, { wake: "log" });
  assert.match(acme.bridge("up", "decision", "--from", "acme-api", "--work", "0007", "CSV or XLSX?").out, /It is in the log, where chief-acme looks/);
  assert.match(acme.bridge("sweep").out, /Waiting for the chief\n {2}0007, acme-api.*decision: CSV or XLSX\?/);
  acme.bridge("log", "note", "--from", "acme-api", "--work", "0007", "reading in the meantime");
  assert.match(acme.bridge("sweep", "--all").out, /Waiting for the chief/);
  acme.bridge("log", "started", "--from", "acme-api", "--work", "0007", "went with CSV, it can be undone");
  assert.doesNotMatch(acme.bridge("sweep", "--all").out, /Waiting for the chief/);
});

test("whoever was waiting for a piece of work is named when it is done", (t) => {
  const acme = new Computer(t).company(PAIR, { wake: "log" });
  acme.bridge("log", "done", "--from", "acme-api", "--work", "0007", "live, 3 orders exported");
  assert.match(acme.bridge("sweep").out, /Done, and somebody was waiting for it\n {2}0007, marketing-acme/);
  assert.match(acme.bridge("sweep").out, /Nothing stopped/);
});

test("a ticket for two repos is done when both are, and the first one is told whose turn it is", (t) => {
  const repos = [{ bot: "acme-api", path: "/code/acme-api" }, { bot: "acme-web", path: "/code/acme-web" }, { bot: "acme-web-old", path: "/code/acme-web-old" }];
  const acme = new Computer(t).company(PAIR, { wake: "log", quietDays: 0, repos });
  const ticket = "engineering/tickets/0009-pause.md";
  const status = () => acme.read(ticket).match(/^Status: (\w+)$/m)[1];
  put(join(acme.folder, ticket), "# 0009: Pause\n\nStatus: open\nPlaybook: feature\nFor: acme-api (leads the batch), then acme-web\nFrom: acme-web-old, which saw it first\nWaiting for it: marketing\n\n## Outcome\n\nacme-web-old stays as it is.\n");
  const log = (event, bot) => acme.bridge("log", event, "--from", bot, "--work", "0009", "https://x.test/pull/3").out;
  assert.doesNotMatch(log("ready", "acme-api"), /acme-web/);
  assert.match(log("merged", "acme-api"), /The ticket says merged now\.\nIt is for acme-web too\. Log done when your own part is seen live.*\nNow it is the turn of acme-web.*\n.* across acme-web --from acme-api --work 0009 /);
  put(join(acme.folder, "log.md"), `${acme.read("log.md")}- ${daysAgo(0)} 23:58 | acme-api > acme-web | 0009 | sent | The route is there\n`);
  assert.match(log("done", "acme-api"), /The ticket says started now\.\nIt is for acme-web too\. The ticket closes with the last part\.\nIs everything that engineering\/area\.md says/);
  assert.equal(status(), "started");
  const { out } = acme.bridge("sweep", "--all");
  assert.match(out, /Started, and then no news\n {2}0009, acme-web,/);
  assert.doesNotMatch(out, /somebody was waiting/);
  assert.doesNotMatch(log("done", "acme-web"), /is for/);
  assert.equal(status(), "done");
  assert.match(acme.bridge("sweep", "--all").out, /Done, and somebody was waiting for it\n {2}0009, marketing-acme/);
});

test("the second repo hears it when the first one is live, once", (t) => {
  const repos = [{ bot: "acme-api", path: "/code/acme-api" }, { bot: "acme-web", path: "/code/acme-web" }];
  for (const events of [["ready", "merged", "done"], ["ready", "done"], ["done"]]) {
    const acme = new Computer(t).company(PAIR, { wake: "log", repos });
    put(join(acme.folder, "engineering/tickets/0009-pause.md"), "# 0009: Pause\n\nStatus: started\nFor: acme-api, then acme-web\n");
    const tell = (text) => put(join(acme.folder, "log.md"), `${acme.read("log.md")}- ${daysAgo(0)} 23:58 | acme-api > acme-web | 0009 | sent | ${text}\n`);
    const log = (event) => acme.bridge("log", event, "--from", "acme-api", "--work", "0009", "https://x.test/pull/3").out;
    log("started");
    tell("The route is on the branch, start on it");
    for (const event of events.slice(0, -1)) assert.doesNotMatch(log(event), /across/, event);
    assert.match(log("done"), /Nobody has told acme-web that your part is live.*\n.* across acme-web --from acme-api --work 0009 /, events.join());
    if (events.length === 1) continue;
    tell("It is live");
    assert.doesNotMatch(log("done"), /across/);
  }
});

test("a builder's task beside the ticket isn't taken for the ticket", (t) => {
  const repos = [{ bot: "acme-api", path: "/code/acme-api" }, { bot: "acme-web", path: "/code/acme-web" }];
  const acme = new Computer(t).company(PAIR, { wake: "log", quietDays: 0, repos });
  const file = (name, text) => put(join(acme.folder, "engineering/tickets", name), text);
  file("ENG-9-pause.md", "# ENG-9: Pause\n\nStatus: open\nPlaybook: feature\nFor: acme-api, then acme-web\n");
  file("ENG-9-builder-task.md", "# The task of the builder\n\nRepo: acme-api\n");
  const log = (event) => acme.bridge("log", event, "--from", "acme-api", "--work", "ENG-9", "https://x.test/pull/3");
  assert.match(log("started").out, /The ticket says started now/);
  assert.match(log("done").out, /It is for acme-web too/);
  assert.match(acme.bridge("sweep", "--all").out, /Started, and then no news\n {2}ENG-9, acme-web, .*: Pause/);
  file("ENG-9-resume.md", "# ENG-9: Resume\n\nStatus: open\n");
  assert.match(log("note").err, /More than one ticket starts with ENG-9: ENG-9-pause\.md, ENG-9-resume\.md/);
  assert.equal(acme.bridge("log", "note", "--from", "acme-api", "--work", "ENG-9-pause", "the name of a file is enough").code, 0);
});

test("whoever finishes work in a repo is asked about its sheet", (t) => {
  const acme = new Computer(t).company(PAIR, { wake: "log" });
  const log = (event, bot) => acme.bridge("log", event, "--from", bot, "https://x.test/pull/3").out;
  assert.match(log("done", "acme-api"), /engineering\/area\.md says about your repo still true/);
  assert.doesNotMatch(log("ready", "acme-api"), /area\.md/);
  assert.doesNotMatch(log("done", "marketing-acme"), /area\.md/);
});

test("the chief can close a ticket that two repos share", (t) => {
  const repos = [{ bot: "acme-api", path: "/code/acme-api" }, { bot: "acme-web", path: "/code/acme-web" }];
  const acme = new Computer(t).company(PAIR, { wake: "log", repos });
  put(join(acme.folder, "engineering/tickets/0009-pause.md"), "# 0009: Pause\n\nStatus: started\nPara: acme-api, acme-web\n");
  assert.match(acme.bridge("log", "done", "--from", "chief-acme", "--work", "0009", "Ana saw both").out, /^In the log\. Nobody was woken\. The ticket says done now\.\s*$/);
});

/** A log written by hand, for what takes days or several bots. */
function withLog(t, lines, more) {
  const acme = new Computer(t).company(PAIR, { wake: "log", ...more });
  put(join(acme.folder, "log.md"), `# Log: acme\n\n${lines.map((line) => `- ${line}\n`).join("")}`);
  return acme;
}

test("a question is answered by the chief, and not by whoever writes to that bot next", (t) => {
  const today = daysAgo(0);
  const asked = [`${today} 10:00 | acme-api > chief-acme | 0007 | decision | CSV or XLSX?`, `${today} 10:01 | acme-api > chief-acme | - | blocked | no access to staging`];
  const open = withLog(t, [...asked, `${today} 10:05 | marketing-acme > acme-api | 0007 | sent | The launch moved`, `${today} 10:06 | marketing-acme > acme-api | - | sent | And the photo`, `${today} 10:07 | acme-api | - | started | Something else`]);
  assert.match(open.bridge("sweep", "--all").out, /Waiting for the chief\n {2}0007, acme-api.*CSV or XLSX\?\n {2}no ticket, acme-api.*no access to staging/);
  const answered = withLog(t, [...asked, `${today} 10:05 | chief-acme > acme-api | 0007 | sent | CSV`, `${today} 10:06 | chief-acme > acme-api | - | sent | Open now`]);
  assert.match(answered.bridge("sweep", "--all").out, /^Nothing stopped\.\s*$/);
});

test("work without a ticket is looked after too, for each bot on its own", (t) => {
  const acme = withLog(t, [`${daysAgo(9)} 10:00 | marketing-acme | - | started | The January newsletter`, `${daysAgo(9)} 11:00 | acme-api | - | done | A typo`, `${daysAgo(0)} 12:00 | acme-api | - | stuck | The database is gone`, `${daysAgo(0)} 12:01 | acme-api | - | note | Reading meanwhile`]);
  const { out } = acme.bridge("sweep");
  assert.match(out, /Stuck\n {2}no ticket, acme-api, .+: The database is gone/);
  assert.match(out, /Started, and then no news\n {2}no ticket, marketing-acme, .+: The January newsletter/);
  acme.bridge("log", "done", "--from", "acme-api", "It came back");
  acme.bridge("log", "dropped", "--from", "marketing-acme", "No newsletter in January");
  assert.match(acme.bridge("sweep", "--all").out, /^Nothing stopped\.\s*$/);
});

test("an area that waits is found, in capitals or not", (t) => {
  const acme = new Computer(t).company(PAIR, { wake: "log" });
  put(join(acme.folder, "engineering/tickets/0009-y.md"), "# 0009: Faster search\n\nStatus: done\nPlaybook: feature\nWaiting for it: Marketing\n");
  assert.match(acme.bridge("sweep").out, /Done, and somebody was waiting for it\n {2}0009, marketing-acme/);
});

test("the way up is for the repo bots", (t) => {
  const acme = new Computer(t).company(PAIR, { wake: "log" });
  const { code, err } = acme.bridge("up", "blocked", "--from", "marketing-acme", "no photos");
  assert.equal(code, 2);
  assert.match(err, /for the repo bots, and marketing-acme isn't one\.\nWrite to chief-acme in grok-bot/);
  assert.equal(acme.log.length, 0);
});

test("the first lines of a log can be written at once, and none gets lost", async (t) => {
  const computer = new Computer(t);
  const acme = computer.company(PAIR, { wake: "log" });
  const all = await Promise.all([1, 2, 3, 4, 5].map((one) => computer.bridgeMeanwhile(acme.at, "log", "note", "--from", "acme-api", `line ${one}`)));
  assert.deepEqual(all.map(({ code }) => code), [0, 0, 0, 0, 0]);
  assert.equal(acme.log.length, 5, acme.read("log.md"));
});
