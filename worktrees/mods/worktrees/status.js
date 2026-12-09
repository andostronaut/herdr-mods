// The status part: the focused pane's worktree, branch and git state as chips,
// for a status row: { "mod": "worktrees", "props": { "part": "status" } }.
//   worktree  the checkout's folder (a linked worktree's own, else the repo's)
//   branch    click copies it
//   ↑ ↓       commits to push and to pull
//   ✎ + ⚠     changed (untracked included), staged, conflicted files
//   ▣         stashes
// The numbers open the Changes panel. The chips, where() and parseStatus()
// follow cybertron288's session-bar (MIT, see THIRD_PARTY_NOTICES.md); the
// icons are Lucide's (ISC, LICENSE-lucide.txt).
import { div, svg } from "gpui-kit";
import { h_flex } from "gpui-base";
import { spaces, panes, focused, exec, watchFolder, theme, home, layout, run, notify, checking } from "herdr";
import { READ, tilde, repoName } from "./git.js";

const ICON = (name) => `mods/worktrees/${name}.svg`;

// The focused pane's folder and machine, else the shown space's.
function where() {
  const f = focused(), space = spaces().find((s) => s.active);
  const pane = f?.pane ? panes().find((p) => p.pane === f.pane) : null;
  const on = f?.pane === null ? (f.terminal?.includes("/") ? f.terminal.split("/")[0] : null) : space?.machine ?? null;
  return { cwd: pane?.cwd ?? f?.cwd ?? space?.folder ?? null, on, pane, space };
}

const base = (path) => (!path ? null : path === home() ? "~" : path.replace(/[\\/]+$/, "").split(/[\\/]/).pop() || "/");

// `git status --porcelain=v1 -z -b`: the branch line, then one record a file.
function parseStatus(stdout) {
  const g = { branch: null, upstream: "", ahead: 0, behind: 0, changed: 0, staged: 0, untracked: 0, conflicts: 0 };
  for (const rec of stdout.split("\0")) {
    if (rec.startsWith("## ")) {
      const body = rec.slice(3);
      g.branch = body.startsWith("HEAD (no branch)") ? "detached" : body.match(/^(?:No commits yet on |Initial commit on )?(.+?)(?:\.\.\.|\s|$)/)?.[1] ?? body;
      g.upstream = body.match(/\.\.\.(\S+)/)?.[1] ?? "";
      g.ahead = Number(body.match(/ahead (\d+)/)?.[1] ?? 0);
      g.behind = Number(body.match(/behind (\d+)/)?.[1] ?? 0);
      continue;
    }
    if (rec.length < 4) continue;
    const xy = rec.slice(0, 2);
    g.changed++;
    if (xy === "??") { g.untracked++; continue; }
    if (/U/.test(xy) || xy === "AA" || xy === "DD") { g.conflicts++; continue; }
    if (xy[0] !== " ") g.staged++;
  }
  return g;
}

// Shows the layout block running `mod`: selects it in every stack on the way and
// shows every node above it. False when the layout has none.
function reveal(mod) {
  const path = [];
  const walk = (n) => {
    if (!n) return false;
    path.push(n);
    if (n.content?.mod === mod) return true;
    for (const c of n.children ?? []) if (walk(c)) return true;
    path.pop();
    return false;
  };
  let found = false;
  try { found = walk(layout()); } catch {}
  if (!found) return false;
  path.forEach((n, i) => {
    if (n.type === "stack" && path[i + 1]?.id) run("layout.select", { stack: n.id, child: path[i + 1].id });
    if (i > 0 && n.id) run("layout.show", { id: n.id });
  });
  return true;
}

// The Changes panel: powertools' git-panel, else Herdr's own.
function openChanges() {
  if (!reveal("git-panel") && !reveal("changes")) notify({ title: "No Changes panel in this layout", level: "info", timeout: 2500 });
}

export function init(v, cx) {
  v.git = null;
  v.width = 1000;
  if (checking()) return;
  cx.timer.every(8000, (cx) => refresh(v, cx));
}

function refresh(v, cx) {
  const { cwd, on } = where();
  if (!cwd) { v.git = null; return; }
  if (v.loading) { v.again = true; return; }
  const key = JSON.stringify([cwd, on]);
  v.loading = true;
  cx.spawn(async (cx) => {
    try {
      const g = (args) => exec("git", [...READ, ...args], { cwd, on });
      const [top, common, gitDir] = await Promise.all([
        g(["rev-parse", "--show-toplevel"]),
        g(["rev-parse", "--path-format=absolute", "--git-common-dir"]),
        g(["rev-parse", "--absolute-git-dir"]),
      ]);
      if (top.code !== 0) { if (v.key === key) v.git = null; return; }
      const [status, stash] = await Promise.all([
        g(["status", "--porcelain=v1", "-z", "-b", "--untracked-files=normal"]),
        g(["rev-list", "--walk-reflogs", "--count", "refs/stash"]).catch(() => null),
      ]);
      if (v.key !== key || status.code !== 0) return;
      const t = top.stdout.trim(), main = common.code === 0 ? common.stdout.trim().replace(/\/\.git$/, "") : t;
      v.git = {
        ...parseStatus(status.stdout),
        stash: stash?.code === 0 ? Number(stash.stdout.trim()) || 0 : 0,
        top: t,
        repo: repoName(main),
        linked: main !== t,
      };
      watch(v, [t, gitDir.code === 0 ? gitDir.stdout.trim() : null], on, cx);
    } catch { if (v.key === key) v.git = null; }
    finally {
      v.loading = false;
      if (v.again) { v.again = false; refresh(v, cx); }
      cx.notify();
    }
  });
}

// Refreshes when the checkout or its git dir changes (this machine only; the
// timer covers others). A linked worktree's git dir is under the main repo's.
function watch(v, [top, gitDir], on, cx) {
  const dirs = on ? [] : [top, gitDir && !gitDir.startsWith(`${top}/`) ? gitDir : null].filter(Boolean);
  const id = dirs.join("\n");
  if (v.watched === id) return;
  for (const w of v.watches ?? []) w.cancel();
  v.watches = [];
  v.watched = id;
  for (const dir of dirs) {
    cx.spawn(async (cx) => {
      try {
        while (v.watched === id) {
          const w = watchFolder(dir);
          v.watches.push(w);
          await w;
          v.watches = v.watches.filter((x) => x !== w);
          if (v.watched !== id) break;
          // Let a burst of writes (an install, a checkout) settle first.
          await cx.sleep(600);
          refresh(v, cx);
        }
      } catch { if (v.watched === id) v.watched = null; }
    });
  }
}

function chip(t, id, { icon, iconColor, color, tip, onClick }, ...kids) {
  let el = h_flex().id(id).h(20).px(7).gap(5).flex_none().items_center().rounded(5)
    .text_size(11.5).text_color(color ?? t.muted)
    .when(Boolean(tip), (el) => el.tooltip(tip))
    .when(Boolean(onClick), (el) => el.cursor_pointer().hover((s) => s.bg(t.hover))
      .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
      .on_click((_e, cx) => { onClick(cx); cx.notify(); }))
    .when(Boolean(icon), (el) => el.child(svg(ICON(icon)).size(11).flex_none().text_color(iconColor ?? color ?? t.dim)));
  for (const k of kids) if (k !== null && k !== undefined && k !== "") el = el.child(k);
  return el;
}

function copy(cx, text, what) {
  cx.write_to_clipboard(text);
  notify({ title: `Copied ${what}`, body: text, timeout: 1500 });
}

export function render(v, cx) {
  const t = theme(), w = where();
  const key = JSON.stringify([w.cwd, w.on]);
  if (key !== v.key) { v.key = key; v.git = null; refresh(v, cx); }
  const g = v.git, roomy = v.width >= 420;
  const name = g ? base(g.top) : base(w.cwd);
  const branch = g?.branch ?? w.pane?.branch ?? w.space?.branch ?? null;
  const path = g?.top ?? w.cwd ?? "";
  const chips = [
    name ? chip(t, "wt-worktree", {
      icon: "folder", iconColor: t.accent, color: t.foreground,
      tip: `${g?.linked ? `Worktree of ${g.repo} · ` : ""}${tilde(path, home())} · click to copy`,
      onClick: (cx) => copy(cx, path, "path"),
    }, div().max_w(180).truncate().child(name)) : null,
    branch ? chip(t, "wt-branch", {
      icon: "git-branch", iconColor: t.accent, color: t.foreground,
      tip: g?.upstream ? `Tracks ${g.upstream} · click to copy` : "Click to copy",
      onClick: (cx) => copy(cx, branch, "branch"),
    }, div().max_w(roomy ? 260 : 140).truncate().child(branch)) : null,
    g?.ahead ? chip(t, "wt-ahead", { icon: "arrow-up", color: t.ansi6, tip: `${g.ahead} to push · open Changes`, onClick: openChanges }, String(g.ahead)) : null,
    g?.behind ? chip(t, "wt-behind", { icon: "arrow-down", color: t.ansi4, tip: `${g.behind} to pull · open Changes`, onClick: openChanges }, String(g.behind)) : null,
    g?.changed ? chip(t, "wt-changed", { icon: "pencil", color: t.ansi11 ?? t.ansi3, tip: `${g.changed} uncommitted (${g.untracked} untracked) · open Changes`, onClick: openChanges }, String(g.changed)) : null,
    g?.staged && roomy ? chip(t, "wt-staged", { icon: "plus", color: t.ansi2, tip: `${g.staged} staged` }, String(g.staged)) : null,
    g?.conflicts ? chip(t, "wt-conflicts", { icon: "triangle-alert", color: t.ansi1, tip: `${g.conflicts} with conflicts · open Changes`, onClick: openChanges }, String(g.conflicts)) : null,
    g?.stash && roomy ? chip(t, "wt-stash", { icon: "archive", color: t.dim, tip: `${g.stash} stash${g.stash === 1 ? "" : "es"}` }, String(g.stash)) : null,
  ];
  let row = h_flex().id("worktrees-status").size_full().px(8).gap(4).items_center().overflow_hidden().text_size(12).text_color(t.muted)
    .on_size_change((size, cx) => { if (Math.abs(size.width - v.width) > 8) { v.width = size.width; cx.notify(); } });
  for (const c of chips) if (c) row = row.child(c);
  return row;
}
