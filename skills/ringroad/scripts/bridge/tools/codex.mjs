// Codex, from its command line. One turn is one `codex exec`. Its first starts a worktree of its own, and the next
// ones go on in the same session. Options checked with codex-cli 0.180.0.

import { onPath, readText, isFile, run, personsEnv, oneLine } from "../lib/base.mjs";
import { oneRun } from "../lib/sessions.mjs";

export default {
  side: "code",
  name: "Codex",
  toOpen: ({ id }) => `codex resume ${id}`,

  checkComputer(add) {
    const program = onPath("codex");
    if (!program) return add("Codex", "missing", "the command codex was not found", "The person installs it, from learn.chatgpt.com/docs, then runs codex login.");
    const signedIn = !run(program, ["login", "status"], { env: personsEnv(), timeout: 30_000 }).code;
    add("Codex", signedIn ? "ok" : "missing", signedIn ? oneLine(run(program, ["--version"]).out) : "nobody is signed in", signedIn ? "" : "The person runs codex login.");
  },

  async turn({ session, prompt, options, shared, record, began }) {
    const answer = `${record}.answer`;
    let id = session.id;
    // Workspace-write alone can't commit or push. With this, a second model of Codex's looks at what leaves the sandbox.
    const allowed = ["--approve-for-me", "--add-dir", shared];
    const chosen = [...(options.model ? ["-m", options.model] : []), ...(options.effort ? ["--effort", options.effort] : []), ...(options.args || [])];
    const result = await oneRun({
      command: "codex",
      args: session.id
        ? ["exec", ...allowed, "resume", session.id, "--json", "-o", answer, ...chosen, "-"]
        : ["exec", ...allowed, "--worktree", "-C", session.path, "--json", "-o", answer, ...chosen, "-"],
      input: prompt,
      session,
      record,
      began,
      see({ type, thread_id, item, message, error }) {
        if (type === "thread.started") id = thread_id;
        // It gives the id before it knows whether anybody is signed in, so only what the model does counts as taken.
        const isAtWork = type === "turn.completed" || (type.startsWith("item.") && item?.type !== "error");
        return { id: isAtWork && id, error: (type === "error" && message) || (type === "turn.failed" && error?.message) };
      },
    });
    return result.ok && isFile(answer) ? { ...result, text: readText(answer).trim() } : result;
  },
};
