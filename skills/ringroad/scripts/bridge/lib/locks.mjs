// One process at a time. A lock is a file with the number of the process that holds it.

import { renameSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { isAlive, isFile, pause, readText } from "./base.mjs";

const BEAT = 15_000; // how often a lock that is held for long is touched

/** One that died leaves its file behind, and its number may be another program's by now, so the time counts too. */
export function isHeld(lock) {
  try {
    return Date.now() - statSync(lock).mtimeMs < 8 * BEAT && isAlive(Number(readText(lock)));
  } catch {
    return false;
  }
}

/** Makes the file, which only one process can do. One that a dead process left is moved away before it is removed:
 * since the last look it may have become somebody's new one, and then it goes back. */
export function take(lock) {
  const aside = `${lock}.${process.pid}`;
  for (let tries = 0; tries < 20; tries++) {
    try {
      writeFileSync(lock, String(process.pid), { flag: "wx" });
      return true;
    } catch {
      if (isHeld(lock)) return false;
    }
    try {
      renameSync(lock, aside);
      if (isHeld(aside)) return renameSync(aside, lock), false;
      rmSync(aside, { force: true });
    } catch {
      // Another one was faster. The next try shows who.
    }
  }
  return false;
}

export const release = (lock) => rmSync(lock, { force: true });

/** After the computer slept, a process that is alive looks dead until its next beat. */
async function wakesUp(lock) {
  if (!isFile(lock) || isHeld(lock) || !isAlive(Number(readText(lock)))) return false;
  await pause(BEAT + 3_000);
  return isHeld(lock);
}

/** Holds the lock while `work` runs, however long that takes. False when another process has it. */
export async function hold(lock, work) {
  if ((await wakesUp(lock)) || !take(lock)) return false;
  const beat = setInterval(() => {
    try {
      utimesSync(lock, new Date(), new Date());
    } catch {
      // Somebody removed the folder. The work goes on.
    }
  }, BEAT);
  try {
    await work();
  } finally {
    clearInterval(beat);
    release(lock);
  }
  return true;
}
