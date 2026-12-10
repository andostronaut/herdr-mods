// What counts as an artifact, and finding a checkout's. An artifact is a file its agents wrote
// for people to read rather than to run: a plan, a note or a review in Markdown, a screenshot or
// a diagram, a PDF, an HTML report, a table. Herdshelf takes those git shows as new or changed in
// the working tree, or as added or changed on this branch since it left the branch it merges
// into, and the screenshots Playwright's MCP server saves where git usually ignores them.
// Nothing here draws.
import { exec } from "herdr";

// Read-only git: no index refresh, no fsmonitor, paths as they are.
const READ = ["--no-optional-locks", "-c", "core.fsmonitor=false", "-c", "core.quotePath=false"];

// The kinds, by extension: each one's icon and its theme color.
export const KINDS = {
  note: { exts: ["md", "mdx", "markdown"], icon: "file-text", color: "ansi4", label: "Note" },
  image: { exts: ["png", "jpg", "jpeg", "gif", "webp", "svg"], icon: "image", color: "ansi5", label: "Image" },
  page: { exts: ["html", "htm"], icon: "globe", color: "ansi6", label: "Page" },
  table: { exts: ["csv", "tsv"], icon: "sheet", color: "ansi2", label: "Table" },
  pdf: { exts: ["pdf"], icon: "file", color: "ansi3", label: "PDF" },
};
const BY_EXT = new Map(Object.entries(KINDS).flatMap(([kind, k]) => k.exts.map((e) => [e, kind])));
export const kindOf = (path) => BY_EXT.get(path.split(".").pop()?.toLowerCase() ?? "") ?? null;

// Where agents save files that git usually ignores: Playwright MCP's screenshots.
const AGENT_FOLDERS = [".playwright-mcp"];
// The newest this many are shown; a long-lived branch can hold hundreds.
export const MAX = 300;
// Times are read for at most this many, the most a shell's arguments comfortably take.
const TIMED = 1200;

// The checkout's artifacts, newest first: { root, items: [{ path, abs, kind, state, at }] },
// with `root` null outside a git repository. `state`: "new" (untracked, or in an agent folder),
// "added" (staged), "changed" (modified), or "branch" (committed on this branch).
export async function gather(cwd, on) {
  const top = await exec("git", [...READ, "rev-parse", "--show-toplevel"], { cwd, on, timeout: 15000 });
  if (top.code !== 0) return { root: null, items: [] };
  const root = top.stdout.trim();
  const git = (args) => exec("git", [...READ, ...args], { cwd: root, on, timeout: 15000 });
  const [status, base, ignored] = await Promise.all([
    git(["status", "--porcelain=v1", "-z", "--untracked-files=all"]),
    baseOf(git),
    git(["ls-files", "-z", "--others", "--ignored", "--exclude-standard", "--", ...AGENT_FOLDERS]),
  ]);
  const found = new Map();
  if (status.code === 0) {
    const recs = status.stdout.split("\0");
    for (let i = 0; i < recs.length; i++) {
      const rec = recs[i];
      if (rec.length < 4) continue;
      const xy = rec.slice(0, 2), path = rec.slice(3);
      // A rename or a copy is followed by its old path.
      if (xy[0] === "R" || xy[0] === "C") i++;
      if (xy.includes("D")) continue;
      found.set(path, xy === "??" ? "new" : xy.includes("A") ? "added" : "changed");
    }
  }
  if (base) {
    const diff = await git(["diff", "--name-status", "-z", "--no-renames", "--diff-filter=AM", base, "HEAD"]);
    if (diff.code === 0) {
      const f = diff.stdout.split("\0");
      for (let i = 0; i + 1 < f.length; i += 2) if (f[i + 1] && !found.has(f[i + 1])) found.set(f[i + 1], "branch");
    }
  }
  if (ignored.code === 0)
    for (const path of ignored.stdout.split("\0")) if (path && !found.has(path)) found.set(path, "new");
  const items = [...found].map(([path, state]) => ({ path, state, kind: kindOf(path) })).filter((x) => x.kind);
  const times = await mtimes(root, items.slice(0, TIMED).map((x) => x.path), on);
  return {
    root,
    items: items
      .filter((x) => times.has(x.path))
      .map((x) => ({ ...x, abs: `${root}/${x.path}`, at: times.get(x.path) }))
      .sort((a, b) => b.at - a.at || a.path.localeCompare(b.path))
      .slice(0, MAX),
  };
}

// Where this branch left the branch it merges into: the merge base with origin's default branch,
// else origin/main, origin/master, main or master. Null on that branch itself.
async function baseOf(git) {
  const [head, origin] = await Promise.all([
    git(["rev-parse", "HEAD"]),
    git(["symbolic-ref", "-q", "--short", "refs/remotes/origin/HEAD"]),
  ]);
  if (head.code !== 0) return null;
  const refs = [origin.code === 0 ? origin.stdout.trim() : null, "origin/main", "origin/master", "main", "master"];
  for (const ref of refs.filter(Boolean)) {
    const mb = await git(["merge-base", "HEAD", ref]);
    if (mb.code !== 0) continue;
    const sha = mb.stdout.trim();
    return sha && sha !== head.stdout.trim() ? sha : null;
  }
  return null;
}

// When each file last changed, in ms, by `date -r`, which macOS and GNU both read as a file's
// time; `./` keeps a name like `-x` or `123` from being read as an option or a number. A file
// that's gone since git looked is left out.
const STAMP = 'for f do t=$(date -r "./$f" +%s 2>/dev/null) && printf "%s\\t%s\\n" "$t" "$f"; done';
async function mtimes(root, paths, on) {
  const out = new Map();
  for (let i = 0; i < paths.length; i += 400) {
    const r = await exec("sh", ["-c", STAMP, "sh", ...paths.slice(i, i + 400)], { cwd: root, on, timeout: 15000 });
    for (const line of r.stdout.split("\n")) {
      const tab = line.indexOf("\t");
      if (tab > 0) out.set(line.slice(tab + 1), Number(line.slice(0, tab)) * 1000);
    }
  }
  return out;
}
