// For the bots' side, any tool without a file here. Most of them can start one of their agents when a web address is
// called, and take the secret the usual way, as a bearer token: Grok Bot does. With one that can't, such as ChatGPT dots
// or Claude Duet, the company sets "wake" to "log", and the chief finds what waits for it in the log.

import { join } from "node:path";

export default {
  side: "bots",
  name: "the bots' tool",

  /** Their own instructions sit inside the tool, out of reach. The text they were given is a file, and that is checked. */
  instructionsOf: ({ folder, isChief }, companyFolder) => join(companyFolder, folder, isChief ? "chief.md" : "lead.md"),
};
