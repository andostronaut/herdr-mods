// Git and folder helpers the parts share. place(), root(), tilde(), slug(), git()
// and repoOf() are the shipped Herdr `worktree` mod's (Apache License 2.0,
// LICENSE-herdr.txt beside this file).
import { panes, exec, appHome, readTextFile } from "herdr";

// Read-only git that doesn't take locks or wake an fsmonitor.
export const READ = ["--no-optional-locks", "-c", "core.fsmonitor=false"];

// Where a space is now: its first terminal's live folder, else where it was made.
export function place(s, all = panes()) {
  if (!s) return null;
  const tabs = new Set((s.tabs ?? []).map((c) => c.id));
  return all.find((p) => tabs.has(p.tab) && p.cwd)?.cwd || s.folder || null;
}

// Herdr's `worktrees.directory`, as its own dialog reads it.
export async function root(userHome) {
  const raw = await readTextFile(`${appHome()}/settings.json`);
  const directory = (raw === null ? {} : JSON.parse(raw))?.worktrees?.directory ?? "~/.herdr/worktrees";
  if (typeof directory !== "string" || !directory.trim()) throw new Error("worktrees.directory must be a non-empty path.");
  let path = directory.replace(/\\/g, "/");
  if (path === "~" || path.startsWith("~/")) path = userHome.replace(/\\/g, "/").replace(/\/$/, "") + path.slice(1);
  if (!path.startsWith("/") && !/^[A-Za-z]:\//.test(path)) throw new Error("worktrees.directory must be an absolute path or start with ~/.");
  return path.replace(/\/+$/, "");
}

export const tilde = (path, userHome) => {
  const [p, h] = [path, userHome ?? ""].map((s) => s.replace(/\\/g, "/"));
  return h && p.startsWith(h) ? `~${p.slice(h.length)}` : path;
};

// A folder name for a branch, as Herdr's dialog makes it.
export const slug = (branch) => {
  const normalized = branch.normalize("NFC");
  const name = normalized.replace(/[^\p{L}\p{M}\p{N}._-]+/gu, "-").replace(/^-+|-+$/g, "");
  if (name) return name;
  // Hash the original name so symbol-only branches do not share a folder.
  let hash = 2166136261;
  for (const char of normalized) hash = Math.imul(hash ^ char.codePointAt(0), 16777619);
  return `branch-${(hash >>> 0).toString(16).padStart(8, "0")}`;
};

export async function git(cwd, args, on, timeout) {
  const r = await exec("git", args, { cwd, on, ...(timeout === undefined ? {} : { timeout }) });
  return { ok: r.code === 0, out: (r.stdout ?? "").trim(), err: (r.stderr ?? r.stdout ?? "").trim() };
}

// The repo's name from its main checkout (or common git dir): a bare repo hidden
// beside its worktrees (<project>/.bare) is named after its project.
export function repoName(main) {
  const parts = main.replace(/\/\.git$/, "").split("/");
  return parts.at(-1) === ".bare" ? parts.at(-2) : parts.at(-1);
}

// The repo a folder belongs to: its main checkout and name, and whether the
// folder is in a linked worktree. null outside git.
export async function repoOf(folder, on) {
  const [top, common] = await Promise.all([
    git(folder, ["rev-parse", "--show-toplevel"], on),
    git(folder, ["rev-parse", "--path-format=absolute", "--git-common-dir"], on),
  ]);
  if (!top.ok) {
    if (/^fatal: not a git repository\b/i.test(top.err)) return null;
    throw new Error(top.err || "git rev-parse --show-toplevel failed.");
  }
  if (!common.ok) throw new Error(common.err || "git rev-parse --git-common-dir failed.");
  const main = common.out.endsWith("/.git") ? common.out.slice(0, -5) : common.out;
  return { top: top.out, main, name: repoName(main), linked: main !== top.out };
}

const slash = (s) => (s ? s.replace(/\/*$/, "/") : "");

// The branch prefix: `git config herdr.branchPrefix` when set (empty: none),
// else the GitHub login gh is signed in as, read from gh's own config (no
// network), else none.
export async function prefixOf(cwd, on) {
  const own = await exec("git", ["config", "--get", "herdr.branchPrefix"], { cwd, on }).catch(() => null);
  if (own?.code === 0) return slash((own.stdout ?? "").trim());
  const gh = await exec("gh", ["config", "get", "-h", "github.com", "user"], { on }).catch(() => null);
  return gh?.code === 0 ? slash((gh.stdout ?? "").trim()) : "";
}
