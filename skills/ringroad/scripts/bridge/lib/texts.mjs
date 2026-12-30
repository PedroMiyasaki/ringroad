// What stops a bot's own instructions from doing their job. It looks for words, not for headings, because everything
// a setup writes may be in the person's language.

import { forward, isFile, readText } from "./base.mjs";

/** A <blank> of the template left behind. Inside a command it is for the bot to fill in, so those don't count. */
function blankLeft(text) {
  return text.replace(/```[\s\S]*?```|`[^`\n]*`/g, "").match(/<(?!https?:|!--)[^<>\n@]{2,400}>/)?.[0];
}

export function textProblems(path, { engineering = false } = {}) {
  if (!isFile(path)) return [`${forward(path)} is not there`];
  const text = readText(path);
  const blank = blankLeft(text);
  return [
    blank && `a blank of the template is left: ${blank}`,
    engineering && !/\bpstack\b/.test(text) && "nothing in it sends the bot to pstack",
  ].filter(Boolean);
}
