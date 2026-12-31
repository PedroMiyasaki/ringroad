// Draws every picture of this repo, once for GitHub's light theme and once for the dark one: node assets/draw.mjs [folder]
// social.png and .claude-plugin/icon.png are social.svg and icon.svg, saved from a browser at their own size.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = process.argv[2] || dirname(fileURLToPath(import.meta.url));
const FONT = `ui-sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif`;
const MONO = `ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace`;

const THEMES = {
  light: { page: "#ffffff", ink: "#1f2328", soft: "#59636e", line: "#d1d9e0", panel: "#f6f8fa", road: "#c8d1da", mark: "#ffffff", sign: "#0b7a55", onSign: "#ffffff", bot: "#0b7a55", person: "#b86e00", car: "#f0a500" },
  dark: { page: "#0d1117", ink: "#f0f6fc", soft: "#9aa4af", line: "#3d444d", panel: "#151b23", road: "#343c47", mark: "#8b949e", sign: "#0f8a61", onSign: "#ffffff", bot: "#3fd394", person: "#ffc53d", car: "#ffc53d" },
};

// ---------------------------------------------------------------- parts

const text = (x, y, words, { size = 18, fill, weight = 400, anchor = "middle", family = FONT, style = "" }) =>
  `<text x="${x}" y="${y}" font-family="${family}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${style ? ` font-style="${style}"` : ""}>${words}</text>`;

const path = (d, { stroke, width = 2, dash = "", cap = "round", extra = "" }) =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="${cap}" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ""}${extra ? ` ${extra}` : ""}/>`;

/** A road that closes on itself: straight above and below, round at both ends. It starts at the top left and goes clockwise. */
const ring = (left, top, right, bottom) => {
  const r = (bottom - top) / 2;
  return `M${left + r} ${top}H${right - r}A${r} ${r} 0 0 1 ${right - r} ${bottom}H${left + r}A${r} ${r} 0 0 1 ${left + r} ${top}Z`;
};

const road = (d, t, width) => path(d, { stroke: t.road, width, cap: "butt" }) + path(d, { stroke: t.mark, width: 2, dash: "13 13", cap: "butt" });

/** Something that drives along a closed road. It stands still for whoever asked their system for less motion. */
const car = (d, { stroke, seconds, start = 0, back = false, width = 7 }) =>
  path(d, { stroke, width, dash: "14 986", extra: `pathLength="1000" class="car" style="animation-duration:${seconds}s;animation-delay:-${start}s${back ? ";animation-direction:reverse" : ""}"` });

const MOTION = `<style>
@keyframes drive{to{stroke-dashoffset:-1000}}
@keyframes turn{to{transform:rotate(360deg)}}
.car{animation:drive linear infinite}
.turn{animation:turn 9s linear infinite}
@media (prefers-reduced-motion:reduce){.car,.turn{animation:none}}
</style>`;

const picture = (width, height, title, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${title}">
<title>${title}</title>
${MOTION}
${body.join("\n")}
</svg>
`;

const arrowHead = (x, y, degrees, fill, size = 9) =>
  `<path d="M${-size} ${-size * 0.62}L0 0L${-size} ${size * 0.62}Z" fill="${fill}" stroke="${fill}" stroke-width="2" stroke-linejoin="round" transform="translate(${x} ${y}) rotate(${degrees})"/>`;

/** The mark on a road that says which way it goes. */
const chevron = (x, y, degrees, colour) => path("M-5 -7L4 0L-5 7", { stroke: colour, width: 3.4, extra: `transform="translate(${x} ${y}) rotate(${degrees})"` });

// ---------------------------------------------------------------- the name, written as a road

/** Letters are strokes: a stem, a round of radius R, or both. Coordinates start at the left stem, on the baseline. */
const R = 36;
const round = `M${R} ${-2 * R}A${R} ${R} 0 1 1 ${R - 0.01} ${-2 * R}Z`;
const LETTERS = {
  r: { wide: R, d: `M0 ${-2 * R}V0M0 ${-R}A${R} ${R} 0 0 1 ${R} ${-2 * R}` },
  i: { wide: 0, d: `M0 ${-2 * R}V0` },
  n: { wide: 2 * R, d: `M0 ${-2 * R}V0M0 ${-R}A${R} ${R} 0 0 1 ${2 * R} ${-R}V0` },
  g: { wide: 2 * R, d: `${round}M${2 * R} ${-2 * R}V4A${R} ${R} 0 0 1 7.6 26.2` },
  o: { wide: 2 * R, d: round },
  a: { wide: 2 * R, d: `${round}M${2 * R} ${-2 * R}V0` },
  d: { wide: 2 * R, d: `${round}M${2 * R} -118V0` },
};
const NAME = [["r", 34], ["i", 38], ["n", 36], ["g", 38], ["r", 28], ["o", 36], ["a", 38], ["d", 0]];
const NAME_WIDTH = NAME.reduce((sum, [letter, gap]) => sum + LETTERS[letter].wide + gap, 0);

function name(x, y, scale, t) {
  let at = 0;
  const parts = NAME.map(([letter, gap]) => {
    const { d, wide } = LETTERS[letter];
    const here = at;
    at += wide + gap;
    const strokes = path(d, { stroke: t.ink, width: 23 });
    const loop = letter === "o" ? `<g class="turn" style="transform-origin:${R}px ${-R}px">${path(`M${R + 12} ${-R}A12 12 0 1 1 ${R} ${-R - 12}`, { stroke: t.car, width: 5.5 })}${arrowHead(R + 6, -R - 12, 0, t.car, 6)}</g>` : "";
    const dot = letter === "i" ? `<circle cx="0" cy="-110" r="13.5" fill="${t.car}"/>` : "";
    return `<g transform="translate(${here} 0)">${strokes}${loop}${dot}</g>`;
  });
  return `<g transform="translate(${x - (NAME_WIDTH * scale) / 2} ${y}) scale(${scale})">${parts.join("")}</g>`;
}

// ---------------------------------------------------------------- signs and exits

const widthOf = (words, size) => words.length * size * 0.56;

/** A road sign, centred on x, with its top at y. The arrow shows which way the exit goes. */
function sign(x, y, words, t, { arrow = "", size = 19, fill = t.sign, ink = t.onSign } = {}) {
  const wide = widthOf(words, size) + 32 + (arrow ? 24 : 0);
  const left = x - wide / 2;
  const parts = [
    `<rect x="${left}" y="${y}" width="${wide}" height="36" rx="7" fill="${fill}"/>`,
    `<rect x="${left + 3}" y="${y + 3}" width="${wide - 6}" height="30" rx="5" fill="none" stroke="${ink}" stroke-opacity=".55" stroke-width="1.4"/>`,
  ];
  if (!arrow) return [...parts, text(x, y + 24.5, words, { size, fill: ink, weight: 600 })].join("");
  const right = arrow === "up"; // above the ring the traffic goes right, below it goes left
  const [cx, cy, s] = [right ? left + wide - 22 : left + 22, y + 18, right ? 1 : -1];
  parts.push(path(`M${cx - 5.5 * s} ${cy + 5.5 * s}L${cx + 5.5 * s} ${cy - 5.5 * s}M${cx - 3 * s} ${cy - 5.5 * s}H${cx + 5.5 * s}V${cy + 3 * s}`, { stroke: ink, width: 2.6 }));
  parts.push(text(right ? x - 12 : x + 12, y + 24.5, words, { size, fill: ink, weight: 600 }));
  return parts.join("");
}

/** An exit leaves the ring in the direction of the traffic, and ends at the sign of an area. */
function exit(x, y, words, t, side) {
  const [up, ahead] = side === "top" ? [-1, 1] : [1, -1];
  const d = `M${x} ${y}C${x + 46 * ahead} ${y} ${x + 62 * ahead} ${y + 14 * up} ${x + 74 * ahead} ${y + 42 * up}`;
  return path(d, { stroke: t.road, width: 17, cap: "butt" }) + sign(x + 80 * ahead, side === "top" ? y - 76 : y + 40, words, t, { arrow: side === "top" ? "up" : "down" });
}

// ---------------------------------------------------------------- the pictures

function heroParts(t) {
  const [outer, inner] = [ring(121, 83, 1159, 361), ring(139, 101, 1141, 343)];
  return [
    exit(300, 92, "support", t, "top"),
    exit(760, 92, "partners", t, "top"),
    exit(980, 352, "hiring", t, "bottom"),
    exit(520, 352, "finance", t, "bottom"),
    road(ring(130, 92, 1150, 352), t, 38),
    car(outer, { stroke: t.car, seconds: 26 }),
    car(outer, { stroke: t.sign, seconds: 26, start: 11 }),
    car(inner, { stroke: t.car, seconds: 34, start: 7, back: true }),
    car(inner, { stroke: t.soft, seconds: 34, start: 24, back: true }),
    name(640, 262, 1.12, t),
  ];
}

const hero = (t) => picture(1280, 444, "ringroad", heroParts(t));

/** What a link to this repo shows. GitHub takes it as a PNG, in the repo's settings. */
const social = (t) => picture(1280, 640, "ringroad", [
  `<rect width="1280" height="640" fill="${t.page}"/>`,
  `<g transform="translate(96 62) scale(.85)">${heroParts(t).join("")}</g>`,
  text(640, 512, "An org chart of AI agents for the company you work at.", { size: 38, weight: 700, fill: t.ink }),
  text(640, 562, "They start out knowing it, and how good teams build with agents.", { size: 29, fill: t.soft }),
]);

/** The o of the name: the ring, one exit, and the loop inside. */
const icon = (t) => picture(512, 512, "ringroad", [
  `<rect width="512" height="512" rx="112" fill="${t.page}"/>`,
  path("M256 104C352 104 372 92 410 46", { stroke: t.ink, width: 40, cap: "round" }),
  `<circle cx="256" cy="268" r="164" fill="none" stroke="${t.ink}" stroke-width="56"/>`,
  `<circle cx="256" cy="268" r="164" fill="none" stroke="${t.page}" stroke-width="6" stroke-dasharray="30 27.24"/>`,
  path("M318 268A62 62 0 1 1 256 206", { stroke: t.car, width: 26 }),
  arrowHead(288, 206, 0, t.car, 30),
]);

function loops(t) {
  const outer = ring(90, 96, 1110, 476);
  const stop = (x, y, words, who, colour, { anchor = "middle", dx = 0, dy = 0 } = {}) => [
    `<circle cx="${x}" cy="${y}" r="10" fill="${colour}" stroke="${t.page}" stroke-width="4"/>`,
    text(x + dx, y + dy, words, { size: 21, weight: 600, fill: t.ink, anchor }),
    text(x + dx, y + dy + 22, who, { size: 16, fill: colour, anchor, weight: 500 }),
  ].join("");
  const [cx, cy, r] = [600, 224, 128];
  const inner = `M${cx} ${cy - r}A${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r}Z`;
  return picture(1200, 610, "The outer loop goes through plan, design, test, deploy and maintain, and back to plan. The inner loop, where the code is built, touches it at the repo bot: write, verify, fix. The outer loop has an exit for each business area.", [
    exit(820, 476, "support", t, "bottom"),
    exit(620, 476, "partners", t, "bottom"),
    exit(420, 476, "hiring", t, "bottom"),
    road(outer, t, 30),
    car(ring(83, 89, 1117, 483), { stroke: t.car, seconds: 30, start: 4 }),
    car(ring(83, 89, 1117, 483), { stroke: t.bot, seconds: 30, start: 19 }),
    ...[[430, 96, 0], [770, 96, 0], [1009, 122, 28], [600, 476, 180], [191, 450, 208], [191, 122, -28]].map(([x, y, degrees]) => chevron(x, y, degrees, t.soft)),
    path(inner, { stroke: t.road, width: 22 }),
    car(inner, { stroke: t.bot, seconds: 7, width: 6 }),
    stop(90, 286, "plan", "you, and whoever decides", t.person, { anchor: "start", dx: 32, dy: -1 }),
    stop(300, 96, "design", "the chief", t.bot, { dy: 48 }),
    stop(900, 96, "test", "the verifier, your reviewers", t.bot, { dy: 48 }),
    stop(1110, 286, "deploy", "you", t.person, { anchor: "end", dx: -32, dy: -1 }),
    stop(900, 476, "maintain", "the repo bot, the leads", t.bot, { dy: -58 }),
    text(cx, cy - 8, "build", { size: 25, weight: 700, fill: t.ink }),
    text(cx, cy + 18, "inner loop, pstack", { size: 17, fill: t.soft }),
    text(cx + r + 22, cy + 6, "write", { size: 18, fill: t.ink, anchor: "start", weight: 600 }),
    text(cx, cy + r + 32, "verify", { size: 18, fill: t.ink, weight: 600 }),
    text(cx - r - 22, cy + 6, "fix", { size: 18, fill: t.ink, anchor: "end", weight: 600 }),
    text(cx, 424, "outer loop", { size: 25, weight: 700, fill: t.ink }),
    text(cx, 448, "ringroad", { size: 18, fill: t.soft }),
    sign(cx, 78, "repo bot", t),
    text(cx - 76, 62, "context goes in", { size: 17, fill: t.soft, anchor: "end", style: "italic" }),
    text(cx + 76, 62, "evidence comes out", { size: 17, fill: t.soft, anchor: "start", style: "italic" }),
  ]);
}

/** The org chart, drawn as roads, and what every bot on it is born with. */
function org(t) {
  const team = [
    [150, "partners", "an area you look after"], [360, "support", "an area you look after"],
    [670, "acme-api", "a repo"], [860, "acme-web", "a repo"], [1050, "acme-infra", "a repo"],
  ];
  const ways = team.map(([x]) => { const s = x < 600 ? -1 : 1; return `M600 70V218Q600 240 ${600 + 22 * s} 240H${x - 22 * s}Q${x} 240 ${x} 262V300`; });
  const plate = (x, wide, title, lines) => [
    `<rect x="${x}" y="428" width="${wide}" height="142" rx="14" fill="${t.panel}" stroke="${t.line}" stroke-width="1.5"/>`,
    text(x + 26, 462, title, { size: 20, weight: 700, fill: t.ink, anchor: "start" }),
    ...lines.map((words, i) => text(x + 26, 492 + i * 26, words, { size: 17, fill: t.soft, anchor: "start" })),
  ].join("");
  return picture(1200, 600, "An org chart. You are at the top, with your job at the company. Under you a chief, who leads engineering. Under the chief one lead for each area you look after, here partners and support, and one bot for each repo, here acme-api, acme-web and acme-infra. Every one of them is born with two things: what your company knows, and how good teams work with agents.", [
    ...ways.map((d) => path(d, { stroke: t.road, width: 26, cap: "butt" })),
    ...ways.map((d) => path(d, { stroke: t.mark, width: 2, dash: "13 13", cap: "butt" })),
    ...ways.map((d, i) => car(d, { stroke: i < 2 ? t.car : t.bot, seconds: 11 + i, start: i * 3.1, width: 7 })),
    sign(600, 34, "you", t, { size: 22, fill: t.person, ink: t.page }),
    text(652, 58, "what your job there lets you decide", { size: 17, fill: t.soft, anchor: "start" }),
    sign(600, 136, "chief", t, { size: 22 }),
    text(662, 160, "leads engineering, from an idea to seen working", { size: 17, fill: t.soft, anchor: "start" }),
    ...team.map(([x, words, note]) => sign(x, 300, words, t) + text(x, 360, note, { size: 16, fill: t.soft })),
    path("M60 394H1140", { stroke: t.line, width: 1.5, dash: "2 8" }),
    `<rect x="484" y="380" width="232" height="28" fill="${t.page}"/>`,
    text(600, 400, "each one is born with", { size: 18, fill: t.ink, weight: 600 }),
    plate(60, 530, "what your company knows", ["An account is a company, a member is a person in it.", "The API goes out first, and the old web keeps working.", "Nothing goes live in the first week of the month."]),
    plate(610, 530, "how good teams work with agents", ["Every stage leaves something the next one can read.", "Whoever builds doesn’t approve. Proof, not promises.", "Work comes down, and little goes up."]),
  ]);
}

function quiet(t) {
  const flow = (d, x, y, degrees, colour, width, dash = "") => path(d, { stroke: colour, width, dash }) + arrowHead(x, y, degrees, colour, 6 + width * 1.5);
  const label = (x, y, lines, colour, anchor = "middle") => lines.map((words, i) => text(x, y + i * 21, words, { size: 17, fill: colour, anchor, weight: 500 })).join("");
  return picture(1200, 520, "The chief sends work down to the area leads and the repo bots. They bring what is ready straight to the person, and write to the chief only when stuck or when a decision is needed. Everything else is a line in the log, which wakes nobody. A script looks at the log for work that stopped.", [
    flow("M508 62C350 70 236 116 206 196", 204, 204, 105, t.bot, 5),
    flow("M692 62C850 70 964 116 994 196", 996, 204, 75, t.bot, 5),
    flow("M262 210C300 158 400 104 508 88", 516, 87, -8, t.person, 2),
    flow("M938 210C900 158 800 104 692 88", 684, 87, 188, t.person, 2),
    label(250, 84, ["work: what, and why"], t.bot, "end"),
    label(948, 84, ["work: what, and why"], t.bot, "start"),
    label(420, 158, ["stuck, or needs", "a decision"], t.person, "start"),
    label(780, 158, ["stuck, or needs", "a decision"], t.person, "end"),
    flow("M292 236H520", 530, 236, 0, t.ink, 3),
    flow("M908 236H680", 670, 236, 180, t.ink, 3),
    label(408, 262, ["what is ready"], t.ink),
    label(792, 262, ["what is ready"], t.ink),
    flow("M200 262V396", 200, 404, 90, t.soft, 2, "2 9"),
    flow("M1000 262V396", 1000, 404, 90, t.soft, 2, "2 9"),
    label(600, 346, ["everything else: one line in the log,", "and nobody wakes up"], t.soft),
    path("M90 424H1110", { stroke: t.road, width: 34, cap: "round" }),
    path("M96 424H1104", { stroke: t.mark, width: 2, dash: "13 13", cap: "butt" }),
    path("M1130 402C1156 390 1166 360 1166 330V100C1166 60 1146 40 1106 40H702", { stroke: t.soft, width: 2, dash: "2 9" }),
    arrowHead(694, 40, 180, t.soft, 9),
    label(1110, 472, ["a script reads the log, and wakes the chief", "only when something stopped"], t.soft, "end"),
    sign(600, 38, "chief", t, { size: 21 }),
    sign(200, 218, "area leads", t),
    sign(1000, 218, "repo bots", t),
    sign(600, 218, "you", t, { size: 21, fill: t.person, ink: t.page }),
    sign(600, 406, "log.md", t, { fill: t.soft, ink: t.page }),
    sign(1143, 300, "sweep", t, { fill: t.soft, ink: t.page }),
  ]);
}

for (const [file, draw] of Object.entries({ hero, org, loops, quiet })) {
  for (const [theme, colours] of Object.entries(THEMES)) writeFileSync(join(OUT, `${file}-${theme}.svg`), draw(colours));
}
for (const [file, draw] of Object.entries({ social, icon })) writeFileSync(join(OUT, `${file}.svg`), draw(THEMES.dark));
