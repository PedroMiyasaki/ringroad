// For the code side, whatever the bridge can't start by itself: a tool with no file here, or one whose sessions the
// chief starts with a tool of its own. The bridge then writes the message, and the chief gives it to the session.

export default {
  side: "code",
  name: "the coding tool",
  startedByChief: true,

  checkComputer(add) {
    add(this.name, "elsewhere", "the chief starts its sessions, so the bridge doesn't look at it");
  },
};
