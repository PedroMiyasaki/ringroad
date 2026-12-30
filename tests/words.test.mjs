// Most of this repo is words that an agent follows, so they are tested like code: what a page names has to exist.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, relative } from "node:path";
import { test } from "node:test";
import { OWN, SKILL, forward } from "./lab.mjs";

const ROOT = dirname(dirname(SKILL));
const filesIn = (folder) => readdirSync(folder).filter((name) => name !== ".git" && name !== "node_modules").flatMap((name) => {
  const path = join(folder, name);
  return statSync(path).isDirectory() ? filesIn(path) : [path];
});
const name = (path) => forward(relative(ROOT, path));
const read = (...parts) => readFileSync(join(...parts), "utf8");
const FILES = filesIn(ROOT).filter((path) => !/\.png$/.test(path));
const PAGES = FILES.filter((path) => path.endsWith(".md"));
const SKILL_PAGES = PAGES.filter((path) => path.startsWith(SKILL));

const withoutCode = (text) => text.replace(/^(`{3,})[\s\S]*?^\1/gm, "").replace(/`[^`\n]*`/g, "``");
const linksOf = (text) => [...withoutCode(text).matchAll(/\]\(([^)\s]+)\)|(?:href|src|srcset)="([^"\s]+)"/g)].map(([, a, b]) => a || b);
/** The way GitHub makes an anchor out of a heading. */
const anchorsOf = (text) => text.replace(/^(`{3,})[\s\S]*?^\1/gm, "").match(/^#+ .+$/gm)?.map((line) =>
  line.replace(/^#+ /, "").replace(/\]\([^)]*\)/g, "").toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, "").trim().replace(/\s/g, "-")) ?? [];

test("every link inside the repo leads somewhere", () => {
  const broken = [];
  for (const page of PAGES) {
    for (const link of linksOf(read(page))) {
      if (/^[a-z]+:/.test(link)) continue;
      const [path, anchor] = link.split("#");
      const target = path ? join(dirname(page), decodeURIComponent(path)) : page;
      if (!existsSync(target)) broken.push(`${name(page)}: ${link}`);
      else if (anchor && target.endsWith(".md") && !anchorsOf(read(target)).includes(anchor)) broken.push(`${name(page)}: ${link}, no such heading`);
    }
  }
  assert.deepEqual(broken, []);
});

test("the skill works alone: nothing in it points outside its folder", () => {
  const outside = SKILL_PAGES.flatMap((page) => linksOf(read(page))
    .filter((link) => !/^[a-z]+:|^#/.test(link) && relative(SKILL, join(dirname(page), link)).startsWith(".."))
    .map((link) => `${name(page)}: ${link}`));
  assert.deepEqual(outside, []);
});

test("the pages and the files that the skill names are there", () => {
  const missing = [];
  for (const page of SKILL_PAGES) {
    for (const [, path] of read(page).matchAll(/`(?:<skill>\/)?((?:references|assets|scripts)\/[\w./-]+\.(?:md|mjs))`/g)) {
      if (!existsSync(join(SKILL, path))) missing.push(`${name(page)}: ${path}`);
    }
  }
  assert.deepEqual(missing, []);
});

test("SKILL.md is what every tool expects, and short enough to read whole", () => {
  const text = read(SKILL, "SKILL.md");
  const [, head] = text.match(/^---\n([\s\S]*?)\n---\n/);
  assert.equal(head.match(/^name: (.+)$/m)[1], basename(SKILL));
  const description = JSON.parse(head.match(/^description: (".+")$/m)[1]);
  assert.ok(description.length <= 500, `the description has ${description.length} characters`);
  assert.ok(text.split("\n").length <= 300);
});

test("every command and every event that a page names exists", () => {
  const source = read(OWN, "bridge.mjs");
  const commands = [...source.match(/const COMMANDS = \{([\s\S]*?)\n\};/)[1].matchAll(/^ {2}"?([\w-]+)"?[,:(]/gm)].map(([, command]) => command);
  assert.ok(commands.includes("down") && commands.includes("install-pstack") && commands.includes("sweep"), commands.join());
  const events = JSON.parse(read(OWN, "lib/company.mjs").match(/EVENTS = (\[[^\]]+\])/)[1]);
  const unknown = [];
  for (const page of PAGES) {
    const text = read(page);
    for (const [, command] of text.matchAll(/\/bridge" ([a-z][\w-]*)/g)) if (!commands.includes(command)) unknown.push(`${name(page)}: ${command}`);
    for (const [, event] of text.matchAll(/\/bridge" log ([a-z]+)/g)) if (!events.includes(event)) unknown.push(`${name(page)}: log ${event}`);
  }
  assert.deepEqual(unknown, []);
});

test("every tool has a page that opens with what was tried, and the README links to it", () => {
  const readme = read(ROOT, "README.md");
  const pages = readdirSync(join(SKILL, "references/tools")).filter((file) => file !== "another-tool.md");
  for (const page of pages) {
    const text = read(SKILL, "references/tools", page);
    assert.match(text.slice(0, 1200), /^\*\*(Tried|Partly tried)/m, `${page} doesn't say what was tried`);
    assert.ok(text.includes(`\`${page.replace(".md", "")}\``), `${page} doesn't give its name in team.json`);
    assert.ok(readme.includes(`skills/ringroad/references/tools/${page}`), `the README doesn't link to ${page}`);
  }
  for (const file of readdirSync(join(OWN, "tools"))) {
    if (file.endsWith(".mjs") && !file.startsWith("any-")) assert.ok(pages.includes(file.replace(".mjs", ".md")), `${file} has no page`);
  }
});

test("the example is what a team looks like: no blank left, and nothing that should have stayed out", () => {
  const example = join(ROOT, "examples/acme");
  for (const path of [...filesIn(join(example, "bots")), ...filesIn(join(example, "company"))]) {
    const text = read(path);
    assert.doesNotMatch(withoutCode(text), /<[A-Za-z][^<>\n]{2,80}>/, `${name(path)} has a blank`);
    assert.doesNotMatch(text, /roast-forty/, `${name(path)} has the password`);
  }
  const team = JSON.parse(read(example, "company/team.json"));
  const bots = [team.chief, ...team.areas, ...team.repos].map(({ bot }) => `${bot}.md`).sort();
  assert.deepEqual(readdirSync(join(example, "bots")).sort(), bots);
});

test("the version is the same everywhere", () => {
  const { version } = JSON.parse(read(OWN, "package.json"));
  for (const file of [".claude-plugin/plugin.json", ".cursor-plugin/plugin.json"]) assert.equal(JSON.parse(read(ROOT, file)).version, version, file);
  assert.equal(read(ROOT, "CHANGELOG.md").match(/^## (\S+)/m)[1], version);
});

test("the pictures are the ones that draw.mjs makes", (t) => {
  const folder = mkdtempSync(join(tmpdir(), "ringroad-"));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  assert.equal(spawnSync(process.execPath, [join(ROOT, "assets/draw.mjs"), folder], { windowsHide: true }).status, 0);
  for (const file of readdirSync(folder)) assert.equal(read(ROOT, "assets", file), read(folder, file), `${file}: run node assets/draw.mjs`);
});

test("no file was mangled on its way here", () => {
  for (const path of FILES) assert.doesNotMatch(read(path), /\uFFFD|\u00e2[\u0080-\u00bf\u201d\u2020]|\u00c3[\u0080-\u00bf]|\r/, name(path));
});