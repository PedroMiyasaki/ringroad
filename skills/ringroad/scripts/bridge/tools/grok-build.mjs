// Grok Build, from its terminal program, `grok`. One turn is one run with the prompt in a file, because it doesn't read
// its input. Its first starts a worktree of its own. Options checked with grok 1.0.122.

import { randomUUID } from "node:crypto";
import { writeFileSync } from "node:fs";
import { onPath, oneLine, personsEnv, run } from "../lib/base.mjs";
import { oneRun } from "../lib/sessions.mjs";

const FROM_THE_MODEL = ["thought", "text", "tool_call", "end"]; // once one of these comes, the message was taken

export default {
  side: "code",
  name: "Grok Build",
  toOpen: ({ id }) => `grok --resume ${id}`,

  checkComputer(add) {
    const program = onPath("grok");
    if (!program) return add("Grok Build", "missing", "the command grok was not found", "The person installs it, from docs.grok.com/build, then runs grok login.");
    add("Grok Build", "ok", `${oneLine(run(program, ["--version"], { env: personsEnv() }).out)}; it shows whether somebody is signed in only when a session starts`);
  },

  async turn({ session, title, prompt, options, shared, record, began }) {
    const file = `${record}.prompt`;
    writeFileSync(file, prompt);
    const id = session.id || randomUUID(); // it takes the id for a new session from whoever starts it
    let words = "";
    return oneRun({
      command: "grok",
      args: [
        ...["--prompt-file", file, "--cwd", session.path, "--output-format", "streaming-json", "--permission-mode", "auto", "--add-dir", shared],
        ...(session.id ? ["--resume", id] : ["--session-id", id, `--worktree=${title.replace(/[^\w-]+/g, "-").toLowerCase()}`]),
        ...(options.model ? ["-m", options.model] : []),
        ...(options.effort ? ["--reasoning-effort", options.effort] : []),
        ...(options.args || []),
      ],
      input: "",
      session,
      record,
      began,
      see({ type, data, message }) {
        if (type === "tool_call") words = ""; // its answer is what it says after the last tool
        if (type === "text") words += data;
        return { id: FROM_THE_MODEL.includes(type) && id, text: words.trim(), error: type === "error" && message };
      },
    });
  },
};
