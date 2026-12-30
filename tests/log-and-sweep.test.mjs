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
