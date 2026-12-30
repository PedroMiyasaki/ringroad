# For agents that work on this repo

If you were asked to set up a team for a company, this is the wrong file: read [skills/ringroad/SKILL.md](skills/ringroad/SKILL.md).

ringroad is a skill: Markdown that an agent follows, templates, and one Node script. People read `README.md` and `docs/`. Agents read `skills/ringroad/`, which has to work alone, because it is all that gets installed.

| Path | What it is |
|---|---|
| `skills/ringroad/SKILL.md` | The recipe, in ten steps |
| `skills/ringroad/references/` | What the recipe opens when it needs it. `tools/` has one page for each tool |
| `skills/ringroad/assets/templates/` | The texts of the bots and the sheets |
| `skills/ringroad/scripts/bridge/` | The script that is copied into every company's folder. `tools/README.md` explains its one extension point |
| `docs/` | The why, the guides and the evidence, for people |
| `examples/` | What really came out. Never edit one to make it look better |
| `assets/draw.mjs` | Draws every SVG, in both themes |
| `tests/` | `node --test`, from the root. `lab.mjs` makes a computer with stand-ins for the tools |

Rules, on top of those in [CONTRIBUTING.md](CONTRIBUTING.md):

- Run `node --test` before you say that something works, and show what came out.
- `SKILL.md` stays under 300 lines, and its description under 500 characters.
- A link from inside `skills/ringroad/` to a page outside it is a full URL. A relative one breaks once the skill is installed.
- The version is in four files, and a test compares them. `CHANGELOG.md` gets a line for whatever a user would notice.
- On Windows, no process may open a window: `windowsHide: true` on every spawn. Nothing the person wrote goes through a shell.
- A claim about a tool goes in its page with the date and the version. The tables in `README.md` and in `docs/reference/tools.md` change with it.
- Never put a real company, person, path or key in this repo.
