import assert from "node:assert/strict";
import { readFileSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { hold } from "../skills/ringroad/scripts/bridge/lib/locks.mjs";
import { Computer, pause } from "./lab.mjs";

/** The lock of a process that is alive, and that hasn't touched it for ten minutes. */
function old(t, name) {
  const lock = join(new Computer(t).home, name);
  const then = new Date(Date.now() - 600_000);
  writeFileSync(lock, String(process.pid));
  utimesSync(lock, then, then);
  return lock;
}

test("after the computer slept, a lock whose owner wakes up stays with its owner", async (t) => {
  const awake = old(t, "awake.pid");
  const lost = old(t, "lost.pid");
  let ran = "";
  const both = Promise.all([hold(awake, () => (ran += "awake")), hold(lost, () => (ran += "lost"))]);
  await pause(1_000);
  utimesSync(awake, new Date(), new Date());
  assert.deepEqual(await both, [false, true]);
  assert.equal(ran, "lost");
  assert.equal(readFileSync(awake, "utf8"), String(process.pid));
});
