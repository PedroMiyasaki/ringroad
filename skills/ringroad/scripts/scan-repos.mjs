#!/usr/bin/env node
// What is in these folders? A quick, read-only look at every git repo under the given paths:
// purpose, stack, activity, commands, CI, contracts, and which repo mentions which.
//
//   node scan-repos.mjs <folder or repo>... [--depth 3] [--max 40]
//
// Prints JSON. Local only: no fetch, no network, nothing written, .env files never opened.
// It finds facts and leaves the judgement to the reader: "likely" and "links" are clues.

import { execFile } from "node:child_process";
import { closeSync, existsSync, openSync, readdirSync, readFileSync, readSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { basename, extname, join, resolve } from "node:path";
import { parseArgs, promisify } from "node:util";

const exec = promisify(execFile);
const SKIP = new Set([
  "node_modules", "dist", "build", "out", "target", "vendor", "coverage", "venv", "env", "__pycache__",
  "bin", "obj", "Pods", "DerivedData", "Library", "AppData", "site-packages",
]);
const DOCUMENTS = new Set([".md", ".mdx", ".txt", ".pdf", ".docx", ".pptx", ".xlsx", ".csv", ".html", ".rtf", ".odt"]);
const DEPLOYS = /\b(deploy|kubectl|helm upgrade|terraform apply|gcloud|aws |flyctl|fly deploy|wrangler|vercel|netlify|cdk |serverless|eas submit)/i;
// Names too common to prove that one repo talks about another.
const COMMON = new Set([
  "api", "app", "apps", "web", "website", "site", "docs", "backend", "frontend", "server", "client", "mobile",
  "admin", "core", "common", "shared", "infra", "tools", "scripts", "platform", "dashboard", "landing", "service", "services",
]);

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { depth: { type: "string", default: "3" }, max: { type: "string", default: "40" } },
});
if (!positionals.length) {
  console.error("Usage: node scan-repos.mjs <folder or repo>... [--depth 3] [--max 40]");
  process.exit(2);
}
const MAX_DEPTH = Number(values.depth) || 3;
const MAX_REPOS = Number(values.max) || 40;

const forward = (path) => path.replace(/\\/g, "/");
const day = (ms) => new Date(ms).toISOString().slice(0, 10);

async function git(repo, ...args) {
  try {
    const { stdout } = await exec("git", ["-C", repo, "-c", "core.fsmonitor=false", ...args], {
      timeout: 15_000,
      maxBuffer: 64 * 1024 * 1024,
      windowsHide: true,
      env: { ...process.env, GIT_OPTIONAL_LOCKS: "0", GIT_TERMINAL_PROMPT: "0" },
    });
    return stdout.trimEnd();
  } catch {
    return "";
  }
}

/** The first part of a text file; big files are cut, not skipped. */
function peek(path, bytes = 64 * 1024) {
  let handle;
  try {
    handle = openSync(path, "r");
    const buffer = Buffer.alloc(bytes);
    return buffer.toString("utf8", 0, readSync(handle, buffer, 0, bytes, 0)).replace(/^\uFEFF/, "");
  } catch {
    return "";
  } finally {
    if (handle !== undefined) closeSync(handle);
  }
}

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, "utf8").replace(/^\uFEFF/, ""));
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- find

const repos = [];
const documents = [];
const notes = [];
const seen = new Set();

function visit(folder, depth) {
  const mark = join(folder, ".git");
  if (existsSync(mark)) {
    if (statSync(mark).isFile() && /\/worktrees\//.test(forward(peek(mark, 500)))) {
      notes.push(`${forward(folder)} is a worktree of another repo; skipped`);
    } else if (!seen.has(folder)) {
      seen.add(folder);
      repos.push(folder);
    }
    return;
  }
  let entries;
  try {
    entries = readdirSync(folder, { withFileTypes: true });
  } catch {
    notes.push(`${forward(folder)} cannot be read; skipped`);
    return;
  }
  for (const entry of entries) {
    const path = join(folder, entry.name);
    if (entry.isFile() && DOCUMENTS.has(extname(entry.name).toLowerCase()) && documents.length < 80) {
      const { size, mtimeMs } = statSync(path);
      documents.push({ path: forward(path), kb: Math.ceil(size / 1024), changed: day(mtimeMs) });
    } else if (entry.isDirectory() && depth > 0 && !entry.name.startsWith(".") && !SKIP.has(entry.name)) {
      visit(path, depth - 1);
    }
  }
}

// ---------------------------------------------------------------- describe

/** The first real paragraph of a README, without badges, headings or HTML. */
function firstParagraph(text) {
  for (const block of text.replace(/<!--[\s\S]*?-->/g, "").split(/\r?\n\s*\r?\n/)) {
    const line = block
      .split(/\r?\n/)
      .filter((row) => !/^\s*(#|<|\[!\[|!\[|```|---|===|\|)/.test(row))
      .join(" ")
      .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/<[^>]+>|\*\*|__|`/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (line.length > 25) return line.length > 280 ? `${line.slice(0, 277)}...` : line;
  }
  return "";
}

function stackOf(files, manifest) {
  const top = files.filter((file) => file.split("/").length <= 3);
  const has = (pattern) => top.some((file) => pattern.test(file));
  const uses = { ...manifest?.dependencies, ...manifest?.devDependencies };
  const markers = [
    ["TypeScript", has(/(^|\/)tsconfig[^/]*\.json$/)],
    ["JavaScript", has(/(^|\/)package\.json$/) && !has(/(^|\/)tsconfig[^/]*\.json$/)],
    ["Next.js", uses.next || has(/(^|\/)next\.config\./)],
    ["React Native", uses["react-native"] || uses.expo],
    ["React", uses.react && !uses.next && !uses["react-native"]],
    ["Vue", uses.vue], ["Svelte", uses.svelte], ["Angular", uses["@angular/core"]],
    ["NestJS", uses["@nestjs/core"]], ["Express", uses.express], ["Fastify", uses.fastify],
    ["Python", has(/(^|\/)(pyproject\.toml|requirements[^/]*\.txt|setup\.py|Pipfile)$/)],
    ["Go", has(/(^|\/)go\.mod$/)], ["Rust", has(/(^|\/)Cargo\.toml$/)],
    ["Java/Kotlin", has(/(^|\/)(pom\.xml|build\.gradle(\.kts)?)$/)],
    ["Ruby", has(/(^|\/)Gemfile$/)], ["PHP", has(/(^|\/)composer\.json$/)], ["Elixir", has(/(^|\/)mix\.exs$/)],
    [".NET", has(/\.(csproj|sln)$/)], ["Flutter", has(/(^|\/)pubspec\.yaml$/)], ["Swift", has(/(^|\/)Package\.swift$/)],
    ["Terraform", has(/\.tf$/)], ["Docker", has(/(^|\/)(Dockerfile|docker-compose[^/]*\.ya?ml|compose\.ya?ml)$/)],
  ];
  return markers.filter(([, found]) => found).map(([name]) => name);
}

function commandsOf(repo, files, manifest) {
  const here = (name) => files.includes(name);
  const commands = {};
  if (manifest) {
    const manager = here("pnpm-lock.yaml") ? "pnpm" : here("yarn.lock") ? "yarn" : here("bun.lock") || here("bun.lockb") ? "bun" : "npm";
    commands.install = `${manager} install`;
    for (const name of ["dev", "start", "build", "test", "lint", "typecheck", "type-check", "check", "e2e", "test:e2e"]) {
      if (manifest.scripts?.[name]) commands[name] = `${manager} run ${name}`;
    }
  }
  if (here("pyproject.toml") || files.some((file) => /^requirements[^/]*\.txt$/.test(file))) {
    const project = `${peek(join(repo, "pyproject.toml"))}\n${peek(join(repo, "requirements.txt"))}\n${peek(join(repo, "requirements-dev.txt"))}`;
    const prefix = here("uv.lock") ? "uv run " : here("poetry.lock") ? "poetry run " : "";
    if (/pytest/i.test(project) || files.some((file) => /(^|\/)(test_[^/]+|conftest)\.py$/.test(file))) commands.pyTest = `${prefix}pytest`;
    if (/ruff/i.test(project)) commands.pyLint = `${prefix}ruff check`;
  }
  if (here("go.mod")) commands.goTest = "go test ./...";
  if (here("Cargo.toml")) commands.rustTest = "cargo test";
  if (here("pom.xml")) commands.javaTest = here("mvnw") ? "./mvnw test" : "mvn test";
  if (here("build.gradle") || here("build.gradle.kts")) commands.javaTest = "./gradlew test";
  if (here("Gemfile")) commands.rubyTest = files.some((file) => file.startsWith("spec/")) ? "bundle exec rspec" : "bundle exec rake test";
  if (here("Makefile")) {
    const targets = [...peek(join(repo, "Makefile")).matchAll(/^([A-Za-z][\w-]*)\s*:(?!=)/gm)].map((match) => match[1]);
    if (targets.length) commands.make = [...new Set(targets)].slice(0, 12).join(", ");
  }
  return commands;
}

async function describe(repo) {
  const [tracked, remoteUrl, originHead, current] = await Promise.all([
    git(repo, "ls-files"),
    git(repo, "config", "--get", "remote.origin.url"),
    git(repo, "symbolic-ref", "--short", "refs/remotes/origin/HEAD"),
    git(repo, "rev-parse", "--abbrev-ref", "HEAD"),
  ]);
  let base = originHead;
  for (const guess of ["origin/main", "origin/master", "origin/develop"]) {
    if (!base && (await git(repo, "rev-parse", "--verify", "--quiet", `refs/remotes/${guess}`))) base = guess;
  }
  const ref = base || "HEAD";
  const [lastCommit, recent, people] = await Promise.all([
    git(repo, "log", "-1", "--format=%cs", ref),
    git(repo, "rev-list", "--count", "--since=90.days", ref),
    git(repo, "log", "--since=90.days", "--format=%ae", ref),
  ]);

  const files = tracked ? tracked.split("\n") : [];
  const manifest = files.includes("package.json") ? readJson(join(repo, "package.json")) : null;
  const pick = (pattern, max = 8) => files.filter((file) => pattern.test(file)).slice(0, max);
  const readme = files.find((file) => /^readme(\.[a-z]+)?$/i.test(file));
  const workflows = pick(/^(\.github\/workflows\/[^/]+\.ya?ml|\.gitlab-ci\.yml|azure-pipelines\.yml|bitbucket-pipelines\.yml|\.circleci\/config\.yml|Jenkinsfile)$/, 20);
  const deploying = workflows.filter((file) => DEPLOYS.test(peek(join(repo, file))));
  const packages = pick(/^[^/]+\/[^/]+\/(package\.json|pyproject\.toml|go\.mod|Cargo\.toml)$/, 60).map((file) => file.split("/").slice(0, 2).join("/"));
  const cargo = files.includes("Cargo.toml") && /^\[workspace\]/m.test(peek(join(repo, "Cargo.toml")));
  const tool = ["pnpm-workspace.yaml", "turbo.json", "nx.json", "lerna.json", "go.work"].find((name) => files.includes(name));
  // A remote may carry a user or a token; only host and path are worth showing.
  const remote = remoteUrl.replace(/^[a-z+]+:\/\//i, "").replace(/^[^@/]*@/, "").replace(/\.git$/, "").replace(":", "/");
  const fetchMark = join(repo, ".git", "FETCH_HEAD");

  const result = {
    name: remote ? basename(remote) : basename(repo),
    path: forward(repo),
    remote: remote || null,
    defaultBranch: base ? base.replace(/^origin\//, "") : null,
    checkedOut: current || null,
    lastCommit: lastCommit || null,
    lastFetch: existsSync(fetchMark) ? day(statSync(fetchMark).mtimeMs) : null,
    commits90Days: Number(recent) || 0,
    people90Days: new Set(people.split("\n").filter(Boolean)).size,
    files: files.length,
    about: (readme && firstParagraph(peek(join(repo, readme)))) || manifest?.description || "",
    stack: stackOf(files, manifest),
    likelyCommands: commandsOf(repo, files, manifest),
    readFirst: pick(/^(readme[^/]*|claude\.md|agents\.md|contributing\.md|architecture\.md|orca\.yaml|docs\/[^/]+\.md)$/i, 12),
    ci: workflows,
    deployHints: {
      onPush: deploying.filter((file) => /\bpush:|\bonly:|\brules:/.test(peek(join(repo, file)))),
      other: [
        ...deploying.filter((file) => !/\bpush:|\bonly:|\brules:/.test(peek(join(repo, file)))),
        ...pick(/^(fly\.toml|vercel\.json|netlify\.toml|wrangler\.(toml|jsonc?)|render\.yaml|Procfile|serverless\.ya?ml|cdk\.json|app\.ya?ml|eas\.json|(.*\/)?(k8s|kubernetes|helm)\/[^/]+|(?!\.github\/workflows\/)(.*\/)?[^/]*(deploy|release)[^/]*(\/[^/]+)?)$/i),
      ],
    },
    contracts: pick(/(^|\/)((openapi|swagger|asyncapi)[^/]*\.(ya?ml|json)|[^/]+\.(proto|avsc)|schema\.(graphql|gql|prisma))$/i),
    tests: files.filter((file) => /(^|\/)(tests?|spec|e2e|__tests__)\/|\.(test|spec)\.[a-z]+$|(^|\/)test_[^/]+\.py$|_test\.go$/.test(file)).length,
  };
  if (tool || manifest?.workspaces || cargo) {
    result.monorepo = { tool: tool || (cargo ? "cargo" : "workspaces"), packages: [...new Set(packages)].slice(0, 24) };
  }
  if (!files.length) result.note = "git lists no files here: an empty repo, or git refuses this folder (safe.directory)";
  return { result, manifest, files };
}

// ---------------------------------------------------------------- links between repos

function namesOf({ result, manifest }, repo) {
  const names = new Set();
  if (result.remote) names.add(result.remote.split("/").slice(-2).join("/"));
  if (manifest?.name && (manifest.name.includes("/") || !COMMON.has(manifest.name.toLowerCase()))) names.add(manifest.name);
  const python = peek(join(repo, "pyproject.toml")).match(/^name\s*=\s*["']([^"']+)["']/m)?.[1];
  const go = peek(join(repo, "go.mod")).match(/^module\s+(\S+)/m)?.[1];
  for (const name of [python, go, result.name]) {
    if (name && (/[-_./]/.test(name) || name.length >= 8) && !COMMON.has(name.toLowerCase())) names.add(name);
  }
  return [...names].filter((name) => name.length >= 4);
}

async function linksFrom(index, described, folders) {
  const others = described.flatMap((other, at) =>
    at === index ? [] : namesOf(other, folders[at]).map((token) => ({ token, to: other.result.name })),
  );
  if (!others.length) return [];
  const found = await git(
    folders[index],
    "grep", "-I", "-i", "-o", "-E",
    "-e", `(^|[^[:alnum:]_-])(${others.map(({ token }) => token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})([^[:alnum:]_-]|$)`,
    "--", ".", ":(exclude,icase)*lock*", ":(exclude)*.env*", ":(exclude)*.min.*", ":(exclude,icase)*changelog*",
  );
  others.sort((one, two) => two.token.length - one.token.length);
  const links = new Map();
  for (const line of found.split("\n").filter(Boolean)) {
    const cut = line.indexOf(":");
    const file = line.slice(0, cut);
    const hit = line.slice(cut + 1).toLowerCase();
    const other = others.find(({ token }) => hit.includes(token.toLowerCase()));
    if (!other) continue;
    const link = links.get(other.to) || { from: described[index].result.name, to: other.to, says: new Set(), files: new Set() };
    link.says.add(other.token);
    if (link.files.size < 5) link.files.add(file);
    links.set(other.to, link);
  }
  return [...links.values()].map((link) => ({ ...link, says: [...link.says], files: [...link.files] }));
}

/** Runs the work a few items at a time: quick, without flooding the computer with git processes. */
async function inParallel(items, work, width = 6) {
  const results = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(width, items.length) }, async () => {
      while (next < items.length) {
        const index = next++;
        results[index] = await work(items[index], index);
      }
    }),
  );
  return results;
}

for (const path of positionals.map((item) => resolve(item))) {
  if (!existsSync(path)) {
    notes.push(`${forward(path)} does not exist`);
  } else if (!statSync(path).isDirectory()) {
    notes.push(`${forward(path)} is a file; read it directly`);
  } else {
    const before = repos.length;
    visit(path, MAX_DEPTH);
    const top = repos.length === before && !seen.has(path) ? await git(path, "rev-parse", "--show-toplevel") : "";
    if (top && resolve(top) !== resolve(homedir()) && !seen.has(resolve(top))) {
      seen.add(resolve(top));
      repos.push(resolve(top));
      notes.push(`${forward(path)} is a folder inside the repo ${top}; the whole repo is described`);
    }
  }
}
if (repos.length > MAX_REPOS) notes.push(`${repos.length} repos found, the first ${MAX_REPOS} described; narrow the path or raise --max`);

const folders = repos.slice(0, MAX_REPOS);
const described = await inParallel(folders, describe);
const links = (await inParallel(folders, (_, index) => linksFrom(index, described, folders))).flat();

console.log(
  JSON.stringify(
    { repos: described.map(({ result }) => result), links, documents, notes },
    null,
    1,
  ),
);
