// For a chief that no command on this computer can reach. Its tool gave the person an address and a secret, which stay
// in the environment: never in a file of the company's, never in a chat.

import { Stop, pause } from "./base.mjs";

/** The secret travels with the message, so nothing goes over plain http, except to this computer itself. */
function isSafe(url) {
  try {
    const { protocol, hostname } = new URL(url);
    return protocol === "https:" || (protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(hostname));
  } catch {
    return false;
  }
}

/** The names carry the company, so that two of them can share a computer. `problem` says why it can't be used, or nothing. */
export function webhookOf(company) {
  const own = company.company.toUpperCase().replace(/[^A-Z0-9]+/g, "_");
  const names = [`RINGROAD_WAKE_URL_${own}`, `RINGROAD_WAKE_SECRET_${own}`];
  const [url, secret] = names.map((name) => process.env[name]);
  if (!url || !secret) {
    return { names, problem: `${names.join(" or ")} is not set on this computer.`, wayOut: "The person sets both for the account that runs the coding tool, then restarts that tool." };
  }
  if (!isSafe(url)) return { names, problem: `The address in ${names[0]} doesn't start with https, so the secret would travel in the open.`, wayOut: "The person sets the https address." };
  return { names, url, secret, problem: "" };
}

export async function callWebhook(company, bots, { message, id, data }) {
  const { url, secret, problem, wayOut } = webhookOf(company);
  if (problem) throw new Stop(problem, wayOut);
  const body = JSON.stringify({ type: `ringroad.${data.event}`, data: { ...data, message } });
  for (const wait of [0, 5_000, 20_000]) {
    await pause(wait);
    const signed = bots.sign?.({ secret, id, body }) || { Authorization: `Bearer ${secret}` };
    const status = await fetch(url, { method: "POST", redirect: "manual", headers: { "Content-Type": "application/json", ...signed }, body }).then((answer) => answer.status, () => 0);
    if (status >= 200 && status < 300) return;
    if (![0, 429, 502, 503, 504].includes(status)) {
      throw new Stop(`${bots.name} refused it (${status}).`, status === 401 || status === 403 ? "Check the secret, and this computer's clock." : "");
    }
  }
  throw new Stop(`${bots.name} did not answer after three tries.`, "If it runs on somebody's computer, that computer has to be on.");
}
