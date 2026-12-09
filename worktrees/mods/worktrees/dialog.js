// The New worktree dialog, with three ways to name it.
//   Random    the folder, and so the space Herdr opens on it, is a sea creature,
//             as Orca names them, and so is the branch, with no prefix (or the
//             branch is what you type, as typed).
//   Prefixed  what you type names the folder, and the branch behind your prefix.
//   Manual    the branch as you type it, the folder named after it, as Herdr's
//             own dialog does.
// The checkout is made the way the shipped Herdr `worktree` mod makes it (Apache
// License 2.0, LICENSE-herdr.txt): `git worktree add` with ten minutes for the
// repo's hooks, then `space.new` on it.
import { div } from "gpui-kit";
import { v_flex, h_flex, InputState, Input } from "gpui-base";
import { run, props, closeOverlay, theme, spaces, panes, exec, home, checking, shared, setShared } from "herdr";
import { place, root, tilde, slug, git, repoOf, prefixOf } from "./git.js";

const NAMES = [
  "anchovy", "angelfish", "barracuda", "blenny", "bluegill", "bonito", "carp", "catfish", "cod",
  "cuttlefish", "damselfish", "dory", "eel", "flounder", "goby", "grouper", "guppy", "haddock",
  "hake", "halibut", "herring", "jellyfish", "killifish", "krill", "lamprey", "limpet", "lionfish",
  "lobster", "mackerel", "manta", "marlin", "minnow", "mullet", "nautilus", "nerite", "octopus",
  "oyster", "perch", "pike", "plaice", "pollock", "pufferfish", "remora", "salmon", "sardine",
  "scallop", "seahorse", "shrimp", "skate", "snapper", "sole", "squid", "starfish", "stingray",
  "sturgeon", "sunfish", "tarpon", "tetra", "trout", "tuna", "turbot", "urchin", "wahoo", "whelk",
  "wrasse",
];
const MODES = [
  { id: "random", label: "Random", placeholder: "branch (optional)" },
  { id: "prefixed", label: "Prefixed", placeholder: "name" },
  { id: "manual", label: "Manual", placeholder: "branch name" },
];
const SPINNER = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];

export function init(v, cx) {
  // Opened with { space, folder } (as Herdr's menus pass), that space; else the one in front.
  const p = props() ?? {};
  v.space = spaces().find((s) => s.id === p.space) ?? spaces().find((s) => s.active) ?? null;
  v.on = v.space?.machine ?? null;
  v.userHome = v.on ? null : home();
  v.repo = undefined; // undefined: looking, null: not in git
  v.name = null; // Random's sea creature
  v.prefix = "";
  v.taken = new Set(); // folder names this repo's worktrees already use
  v.error = "";
  v.busy = false;
  // The way you named the last one.
  const last = shared("worktrees")?.mode;
  v.mode = MODES.some((m) => m.id === last) ? last : "random";
  v.inputFocused = true;
  makeInput(v, "");
  v.handle = cx.focus_handle();
  v.handle.focus();
  v.input.focus();
  if (checking()) return;
  cx.spawn(async (cx) => {
    try {
      if (v.on) {
        const r = await exec("sh", ["-c", 'printf %s "$HOME"'], { on: v.on });
        if (r.code !== 0 || !r.stdout.trim()) throw new Error("Could not find the remote home folder.");
        v.userHome = r.stdout.trim();
      }
      v.root = await root(v.userHome);
      // The focused terminal's folder first, as Herdr's menu does; then the
      // space's own, so a terminal that wandered off the repo still finds it.
      const focused = panes().find((q) => q.focused && q.cwd)?.cwd;
      const tries = [...new Set([p.folder, focused, place(v.space), v.space?.folder].filter(Boolean))];
      v.folder = tries[0] ?? v.userHome;
      let repo = null, failure = null;
      for (const folder of tries) {
        try { repo = await repoOf(folder, v.on); } catch (error) { failure ??= error; }
        if (repo) { v.folder = folder; break; }
      }
      if (!repo && failure) throw failure;
      if (repo) {
        const [list, prefix] = await Promise.all([
          git(repo.main, ["worktree", "list", "--porcelain"], v.on),
          prefixOf(repo.top, v.on),
        ]);
        for (const line of list.out.split("\n")) if (line.startsWith("worktree ")) v.taken.add(line.slice(9).split("/").pop());
        v.prefix = prefix;
        await pick(v, repo);
      }
      v.repo = repo;
      cx.notify();
      cx.timer.after(100, () => v.input.focus());
    } catch (error) {
      v.repo = null;
      v.error = String(error?.message ?? error);
      cx.notify();
    }
  });
}

// The field: one per mode, for its placeholder; the text carries over.
function makeInput(v, value) {
  v.input?.release();
  const mode = MODES.find((m) => m.id === v.mode);
  v.text = value;
  v.input = InputState.new({ value, placeholder: mode.placeholder });
  v.input.set_selected_range({ start: value.length, end: value.length });
  v.input.on("change", (_e, cx) => { v.text = v.input.value(); v.error = ""; cx.notify(); });
  v.input.on("submit", (_e, cx) => go(v, cx));
  v.input.on("focus", (_e, cx) => { v.inputFocused = true; cx.notify(); });
  v.input.on("blur", (_e, cx) => { v.inputFocused = false; cx.notify(); });
}

function setMode(v, mode, cx) {
  if (v.busy || mode === v.mode) return;
  v.mode = mode;
  setShared("worktrees", { ...(shared("worktrees") ?? {}), mode });
  makeInput(v, v.text);
  v.error = "";
  v.input.focus();
  cx.notify();
}

// A creature no worktree of this repo uses and no folder holds yet.
async function pick(v, repo) {
  const pool = NAMES.filter((n) => n !== v.name && !v.taken.has(n));
  while (pool.length) {
    const n = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
    if (!(await exists(v, `${v.root}/${repo.name}/${n}`))) { v.name = n; return; }
    v.taken.add(n);
  }
  let k = 2;
  while (await exists(v, `${v.root}/${repo.name}/${NAMES[0]}-${k}`)) k++;
  v.name = `${NAMES[0]}-${k}`;
}

async function exists(v, path) {
  const r = await exec("test", ["-e", path], { on: v.on }).catch(() => null);
  return r?.code === 0;
}

function reroll(v, cx) {
  if (v.busy || !v.repo) return;
  cx.spawn(async (cx) => { await pick(v, v.repo); cx.notify(); });
}

// The folder and branch the field makes in this mode, or what's missing.
// Spaces become dashes; a prefix typed again isn't doubled.
function plan(v) {
  const typed = v.text.trim().replace(/\s+/g, "-").replace(/\/+$/, "");
  const pre = v.prefix;
  const tail = pre && typed.startsWith(pre) ? typed.slice(pre.length) : typed;
  // Random has no prefix: the branch is the creature, or what was typed.
  if (v.mode === "random") return { folder: v.name, branch: typed || v.name || "" };
  if (v.mode === "prefixed") return tail ? { folder: slug(tail), branch: pre + tail } : { need: "Type a name." };
  return typed ? { folder: slug(typed), branch: typed } : { need: "Type a branch name." };
}

function key(v, e, cx) {
  if (e.key === "escape") return closeOverlay(props().overlay);
  // Tab and Shift-Tab step through the three ways.
  if (e.key === "tab") {
    const i = MODES.findIndex((m) => m.id === v.mode);
    setMode(v, MODES[(i + (e.modifiers?.shift ? MODES.length - 1 : 1)) % MODES.length].id, cx);
    cx.stop_propagation();
  }
}

function go(v, cx) {
  if (v.busy || !v.repo || !v.name) return;
  v.busy = true;
  v.error = "";
  cx.notify();
  cx.spawn(async (cx) => {
    try { v.error = await create(v); } catch (error) { v.error = String(error?.message ?? error); }
    v.busy = false;
    if (!v.error) closeOverlay(props().overlay);
    cx.notify();
  });
}

async function create(v) {
  const { folder, branch, need } = plan(v);
  if (need) return need;
  if (!(await git(v.repo.top, ["check-ref-format", "--branch", branch], v.on)).ok) return `"${branch}" is not a valid branch name.`;
  const path = `${v.root}/${v.repo.name}/${folder}`;
  if (await exists(v, path)) return `${tilde(path, v.userHome)} exists already${v.mode === "random" ? ": ↻ picks another" : ""}.`;
  const known = (await git(v.repo.main, ["show-ref", "--verify", "--quiet", `refs/heads/${branch}`], v.on)).ok;
  const add = known ? ["worktree", "add", path, branch] : ["worktree", "add", "-b", branch, path, "HEAD"];
  const r = await git(v.repo.top, add, v.on, 600_000);
  if (!r.ok) return r.err || "git worktree add failed.";
  // Left unnamed, the space follows its folder.
  run("space.new", { folder: path, machine: v.on ?? "" });
  return "";
}

function modes(v, t) {
  let row = h_flex().flex_none().gap(2).p(2).rounded(7).border(1).border_color(t.border).bg(t.background);
  for (const m of MODES) {
    const on = m.id === v.mode;
    row = row.child(
      h_flex()
        .id(`mode-${m.id}`)
        .h(22)
        .px(8)
        .items_center()
        .rounded(5)
        .cursor_pointer()
        .text_size(12)
        .text_color(on ? t.foreground : t.muted)
        .when(on, (el) => el.bg(t.selected))
        .when(!on, (el) => el.hover((s) => s.bg(t.hover)))
        .on_click((_e, cx) => setMode(v, m.id, cx))
        .child(m.label),
    );
  }
  return row;
}

export function render(v) {
  const t = theme();
  const r = v.repo;
  const p = r ? plan(v) : {};
  const prefixed = v.mode === "prefixed" && Boolean(v.prefix);
  return v_flex()
    .id("worktrees")
    .track_focus(v.handle)
    .on_key_down((e, cx) => key(v, e, cx))
    .size_full()
    .p(16)
    .gap(10)
    .bg(t.popover)
    .text_size(13)
    .child(
      h_flex()
        .items_center()
        .gap(8)
        .child(div().flex_1().min_w(0).truncate().font_semibold().text_color(t.foreground).child(`New worktree${r ? ` of ${r.name}` : ""}`))
        .when(Boolean(r), (el) => el.child(modes(v, t))),
    )
    .when(r === undefined && !v.error, (el) => el.child(div().text_color(t.muted).child("…")))
    .when(r === null && !v.error, (el) =>
      el.child(div().text_color(t.muted).child(`${v.folder ? tilde(v.folder, v.userHome) : "This folder"} is not in a git repository.`)))
    .when(Boolean(r), (el) =>
      el
        .child(
          h_flex()
            .h(32)
            .px(10)
            .items_center()
            .rounded(6)
            .border(1)
            .border_color(v.inputFocused ? t.accent : t.input)
            .bg(t.background)
            .when(prefixed, (row) => row.child(div().flex_none().text_color(t.dim).child(v.prefix)))
            .child(Input.new(v.input).flex_1().min_w(0).h(30).items_center().text_color(t.foreground)),
        )
        .child(
          h_flex()
            .gap(8)
            .items_center()
            .child(div().flex_none().text_color(t.muted).child("Folder"))
            .child(div().flex_none().font_semibold().text_color(p.folder ? t.foreground : t.dim).child(p.folder ?? "…"))
            .when(v.mode === "random", (row) =>
              row.child(
                div()
                  .id("reroll")
                  .flex_none()
                  .px(6)
                  .rounded(5)
                  .cursor_pointer()
                  .text_size(12)
                  .text_color(t.accent)
                  .hover((s) => s.bg(t.hover))
                  .on_click((_e, cx) => reroll(v, cx))
                  .child("↻ another"),
              ))
            .child(div().flex_1().min_w(0).truncate().text_size(11.5).text_color(t.dim).child(`${tilde(v.root, v.userHome)}/${r.name}/`)),
        )
        .child(
          div()
            .text_size(11.5)
            .text_color(t.dim)
            .child(p.branch
              ? `Branch ${p.branch}. One that exists is checked out; a new one starts from here.`
              : v.mode === "prefixed" && !v.prefix
                ? "No prefix: sign in to gh, or set git config herdr.branchPrefix."
                : "The branch is what you type."),
        ),
    )
    .when(Boolean(v.error), (el) => el.child(div().text_color(t.blocked).child(v.error)))
    .child(div().flex_1())
    .child(
      h_flex()
        .justify_end()
        .gap(6)
        .text_size(11)
        .text_color(t.dim)
        .when(v.busy, (el) => el.child(div().frames(SPINNER, 90)))
        .child(v.busy ? "working…" : r ? "tab mode · ↵ create · esc cancel" : "esc close"),
    );
}
