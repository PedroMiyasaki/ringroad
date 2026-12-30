// OpenCode, from its command line. One turn is one `opencode run`, and its first starts a worktree of its own.
// Tried with OpenCode 2.5.1. It works with whichever model accounts the person connected to it.
// Every command but `run` gets --standalone. Without it OpenCode starts its shared server, which goes on with any
// conversation in the middle of a turn, even one that is alive somewhere else. references/tools/opencode.md has the tries.

import { onPath, oneLine, personsEnv, run, shorten } from "../lib/base.mjs";
import { oneRun } from "../lib/sessions.mjs";

export default {
  side: "code",
  name: "OpenCode",
  toOpen: ({ id }) => `opencode --standalone --session ${id}`,

  checkComputer(add, company) {
    const program = onPath("opencode") || onPath("opencode2");
    if (!program) return add("OpenCode", "missing", "the command opencode was not found", "The person installs it (opencode.ai) and connects a model: opencode auth login.");
    const { out, err, code } = run(program, ["models", "--standalone"], { env: personsEnv(), timeout: 60_000 });
    const models = out.match(/^[\w.-]+\/\S+$/gm) || [];
    const wanted = company?.run?.model?.replace(/#.*/, "");
    if (!models.length) return add("OpenCode", "missing", code ? `it did not list its models: ${shorten(oneLine(err || out), 200)}` : "no model is connected", "The person connects one: opencode auth login.");
    if (wanted && !models.includes(wanted)) return add("OpenCode", "missing", `${wanted}, which team.json asks for, is not connected`, "The person connects it: opencode auth login. Or choose another of: opencode models --standalone.");
    add("OpenCode", "ok", wanted ? `runs ${wanted}` : `${models.length} models connected, and team.json names none, so it runs on the person's own default`);
  },

  turn({ session, title, prompt, options, record, began }) {
    const model = options.model && `${options.model}${options.effort && !options.model.includes("#") ? `#${options.effort}` : ""}`;
    return oneRun({
      command: onPath("opencode") ? "opencode" : "opencode2",
      args: [
        "run",
        ...(session.id ? ["--session", session.id] : [`--worktree=${title.replace(/[^\w-]+/g, "-").toLowerCase()}`, "--title", title]),
        ...["--format", "json", "--auto"], // what the person denied in their settings stays denied
        ...(model ? ["-m", model] : []),
        ...(options.args || []),
      ],
      input: prompt,
      session,
      record,
      began,
      see: (event) => ({
        id: event.sessionID,
        text: event.type === "text" && event.part?.text,
        error: event.type === "error" && (event.error?.data?.message || event.error?.message || event.error?.name),
      }),
    });
  },
};
