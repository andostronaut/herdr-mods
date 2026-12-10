// Herdcrew's state, shared with the `crew` command the agents run, in ~/.local/state/herdcrew/:
//
//   crews.json        { crews: [{ id, name, hold, created, members: [{ address, name, space, tab,
//                     program }] }] }, written by the panel alone, and only over what it read
//   log-<id>.jsonl    a crew's messages, one JSON object a line, appended by both: a message
//                     { id, at, from, to, kind, text, re? } (`to` an address, or "*" for everyone
//                     but the sender; `kind` intro, tell, reply, post or status, the last two
//                     written down for all to read and never delivered), or what happened to one
//                     { event, id, to?, at }: approved, dropped, delivered (to one mate), gone,
//                     or notified (the person was told it waits for their OK)
//                     (that mate's terminal ended); and { event: "held", at, why } when the
//                     engine held a crew after a burst
//   notes-<id>.md     the crew's shared notes, which `crew post` adds to
//   engine.json       { id, at }: the Herdr window whose engine delivers, so two windows don't;
//                     taken only when there is something to deliver
import { exec, home, readTextFile, writeTextFile } from "herdr";

export const SYSTEM = "herdcrew";
export const dir = () => `${home()}/.local/state/herdcrew`;
export const crewsPath = () => `${dir()}/crews.json`;
export const logPath = (id) => `${dir()}/log-${id}.jsonl`;
export const notesPath = (id) => `${dir()}/notes-${id}.md`;
export const leasePath = () => `${dir()}/engine.json`;

export async function ensureDir() {
  await exec("mkdir", ["-p", dir()]).catch(() => null);
}

// { text, crews }: the file as read (what a write must still find there) and its crews.
export async function readCrews() {
  const text = await readTextFile(crewsPath()).catch(() => null);
  let crews = [];
  try {
    crews = JSON.parse(text ?? "{}").crews ?? [];
  } catch {
    crews = [];
  }
  return { text, crews: Array.isArray(crews) ? crews : [] };
}

// Writes the crews only if the file is still what was read; false when it changed meanwhile.
export async function writeCrews(text, crews) {
  try {
    await writeTextFile(crewsPath(), `${JSON.stringify({ crews }, null, 2)}\n`, text);
    return true;
  } catch {
    return false;
  }
}

// One line in one write, appended (O_APPEND), so it never interleaves with an agent's.
export async function append(id, record) {
  const line = JSON.stringify({ at: Date.now(), ...record });
  await exec("sh", ["-c", 'printf "%s\\n" "$1" >> "$2"', "sh", line, logPath(id)]);
}

// The crew's messages, oldest first, each with what happened to it, and the engine's holds.
export async function readLog(id) {
  return fold((await readTextFile(logPath(id)).catch(() => null)) ?? "");
}

export function fold(text) {
  const byId = new Map(), holds = [];
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    let r;
    try {
      r = JSON.parse(line);
    } catch {
      continue;
    }
    if (r.event === "held") holds.push(r);
    else if (r.event) {
      const m = byId.get(r.id);
      if (!m) continue;
      if (r.event === "approved") m.approved = true;
      else if (r.event === "dropped") m.dropped = true;
      else if (r.event === "delivered" || r.event === "gone") m.done.add(r.to);
      else if (r.event === "notified") m.notified = true;
    } else if (r.id && typeof r.text === "string") {
      byId.set(r.id, { ...r, approved: false, dropped: false, notified: false, done: new Set() });
    }
  }
  return { messages: [...byId.values()], holds };
}

// Who a message goes to: one mate, or every member but the sender.
export function recipients(m, crew) {
  if (m.to === "*") return crew.members.map((x) => x.address).filter((a) => a !== m.from);
  return [m.to];
}

// posted, dropped, delivered, held (waiting for your OK) or queued (for the mate to be free).
// A note or a status: written down for all to read, never delivered.
export const quiet = (m) => m.kind === "post" || m.kind === "status";

export function status(m, crew) {
  if (quiet(m)) return "posted";
  if (m.dropped) return "dropped";
  if (recipients(m, crew).every((r) => m.done.has(r))) return "delivered";
  if (crew.hold && m.from !== SYSTEM && !m.approved) return "held";
  return "queued";
}

// A member's last status line, { text, at }, or null.
export function latestStatus(messages, address) {
  let found = null;
  for (const m of messages) if (m.kind === "status" && m.from === address) found = { text: m.text, at: m.at ?? 0 };
  return found;
}

// The notes' entries, oldest first, from their `## <name> · <time>` headings: [{ head, body }].
// What the person wrote before the first heading (the `# <crew>` title aside) is one entry, Notes.
export function noteEntries(text) {
  const out = [{ head: "Notes", body: [] }];
  for (const line of (text ?? "").split("\n")) {
    if (line.startsWith("## ")) out.push({ head: line.slice(3).trim(), body: [] });
    else if (out.length > 1 || !line.startsWith("# ")) out[out.length - 1].body.push(line);
  }
  return out.map((e) => ({ head: e.head, body: e.body.join("\n").trim() })).filter((e, i) => i > 0 || e.body);
}

export function nameOf(crew, address) {
  if (address === SYSTEM) return "Herdcrew";
  if (address === "*") return "everyone";
  return crew.members.find((x) => x.address === address)?.name ?? address;
}

export function newId(prefix) {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}
