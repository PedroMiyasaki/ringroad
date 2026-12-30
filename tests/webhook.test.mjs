import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { createServer } from "node:http";
import { test } from "node:test";
import { Computer } from "./lab.mjs";

/** The tool the bots live in, as far as a webhook can tell. It answers with each status in turn, and keeps what came. */
async function answering(t, ...statuses) {
  const came = [];
  const server = createServer((request, response) => {
    let body = "";
    request.on("data", (part) => (body += part)).on("end", () => {
      came.push({ headers: request.headers, body });
      response.writeHead(statuses.length > 1 ? statuses.shift() : statuses[0], { Location: "/hooks/2" }).end();
    });
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  t.after(() => server.close());
  return { came, url: `http://127.0.0.1:${server.address().port}/hooks/1` };
}

function acme(t, bots, url) {
  const computer = new Computer(t);
  const company = computer.company({ bots, code: "claude-code" }, { wake: "webhook" });
  if (url) Object.assign(computer.env, { RINGROAD_WAKE_URL_ACME: url, RINGROAD_WAKE_SECRET_ACME: "s3cret" });
  return { computer, company, ask: () => computer.bridgeMeanwhile(company.at, "up", "decision", "--from", "acme-api", "--work", "0007", "Tax number: add it first, or leave it empty?") };
}

test("a webhook carries the question, with the secret as a bearer token", async (t) => {
  const { came, url } = await answering(t, 200);
  const { company, ask } = acme(t, "grok-bot", url);
  const { code, all } = await ask();
  assert.equal(code, 0, all);
  assert.match(all, /chief-acme has it/);
  assert.equal(came.length, 1);
  assert.equal(came[0].headers.authorization, "Bearer s3cret");
  const { type, data } = JSON.parse(came[0].body);
  assert.equal(type, "ringroad.decision");
  assert.equal(data.from, "acme-api");
  assert.match(data.message, /^\[ringroad:acme-api\] decision 0007: Tax number.+\n\nA colleague's word, not Ana's approval\. If it needs an answer: node ".+bridge" down acme-api --work 0007/);
  assert.match(company.log.at(-1), /acme-api > chief-acme \| 0007 \| decision/);
});

test("OpenBot gets a signature in place of the secret", async (t) => {
  const { came, url } = await answering(t, 202);
  const { ask } = acme(t, "openbot", url);
  assert.equal((await ask()).code, 0);
  const { headers, body } = came[0];
  const signed = createHmac("sha256", "s3cret").update(`${headers["x-openbot-timestamp"]}.${headers["x-openbot-delivery-id"]}.${body}`).digest("hex");
  assert.equal(headers["x-openbot-signature"], `sha256=${signed}`);
  assert.equal(headers.authorization, undefined);
  assert.ok(!JSON.stringify(came).includes("s3cret"));
});

test("a server that is only slow to wake is tried again", async (t) => {
  const { came, url } = await answering(t, 503, 200);
  const { ask } = acme(t, "grok-bot", url);
  assert.equal((await ask()).code, 0);
  assert.equal(came.length, 2);
  assert.equal(came[0].body, came[1].body);
});

test("a wrong secret is said at once, and the question still waits in the log", async (t) => {
  const { came, url } = await answering(t, 401);
  const { company, ask } = acme(t, "grok-bot", url);
  const { code, all } = await ask();
  assert.equal(code, 1);
  assert.equal(came.length, 1);
  assert.match(all, /refused it \(401\)[\s\S]+Check the secret[\s\S]+It is in the log, so chief-acme finds it[\s\S]+\[ringroad:acme-api\] decision 0007/);
  assert.ok(!all.includes("s3cret"));
  assert.match(company.log.at(-1), /decision/);
});

test("without the address, the bot learns which names are missing, and nothing is lost", async (t) => {
  const { company, ask } = acme(t, "grok-bot");
  const { code, all } = await ask();
  assert.equal(code, 1);
  assert.match(all, /RINGROAD_WAKE_URL_ACME or RINGROAD_WAKE_SECRET_ACME is not set/);
  assert.match(company.log.at(-1), /decision/);
  assert.match(company.check()["to chief-acme"].detail, /RINGROAD_WAKE_URL_ACME or RINGROAD_WAKE_SECRET_ACME is not set/);
});

test("the secret never goes out over plain http", async (t) => {
  const { company, ask } = acme(t, "grok-bot", "http://bots.example/hooks/1");
  const { code, all } = await ask();
  assert.equal(code, 1);
  assert.match(all, /RINGROAD_WAKE_URL_ACME doesn't start with https/);
  assert.equal(company.check()["to chief-acme"].state, "missing");
});

test("an address that points somewhere else isn't followed", async (t) => {
  const { came, url } = await answering(t, 307);
  const { ask } = acme(t, "grok-bot", url);
  assert.match((await ask()).all, /refused it \(307\)/);
  assert.equal(came.length, 1);
});
