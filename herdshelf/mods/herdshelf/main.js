// Herdshelf: the artifacts of the worktree in view, newest first, for a side panel. They are the
// plans, notes and reviews its agents wrote, their screenshots and reports; shelf.js says which
// files those are. It follows the focused terminal's checkout, as the Changes panel does, and a
// click opens a file in the tab's file editor the way the Files panel does: once in a passing
// tab, twice to keep it, with Alt on the editor's other side. Without Power Tools' file-editor,
// a file on this computer opens in its default app.
import { View, div, svg } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { spaces, panes, focused, exec, watchFolder, theme, home, appHome, layout, shared, setShared, run, window, readTextFile, notify, checking } from "herdr";
import { gather, KINDS } from "./shelf.js";

const MOD = "herdshelf";
const ICON = (name) => `mods/${MOD}/${name}.svg`;
const EDITOR = "file-editor";
// How often it looks at what's focused and whether it shows: cheap, no program runs.
const TICK = 1500;
// How often it reads the checkout again while shown; a folder watch covers this computer sooner.
const EVERY = 20000;
// After a change in the folder, so a burst of writes (a build, an install) is read once.
const SETTLE = 1500;
// The state letters, as git's: untracked, added, modified, and committed on the branch.
const STATE = {
  new: { mark: "U", color: "ansi2", label: "New, not in git yet" },
  added: { mark: "A", color: "ansi2", label: "Added" },
  changed: { mark: "M", color: "ansi3", label: "Changed" },
  branch: { mark: "•", color: "dim", label: "Committed on this branch" },
};

// The focused pane's folder and machine, as Herdline finds them.
function where() {
  const f = focused(), space = spaces().find((s) => s.active);
  const pane = f?.pane ? panes().find((p) => p.pane === f.pane) : null;
  const on = f?.pane === null ? (f.terminal?.includes("/") ? f.terminal.split("/")[0] : null) : space?.machine ?? null;
  return { cwd: pane?.cwd ?? f?.cwd ?? space?.folder ?? null, on: on ?? null };
}

// Whether this panel shows: nothing above it hidden, and it the chosen child of every stack.
// A copy that isn't a layout block (a pane, an overlay) always shows.
function shown() {
  let inLayout = false;
  const visit = (n, open) => {
    if (!n || typeof n !== "object") return false;
    const here = open && !n.hidden;
    if (n.content?.mod === MOD) { inLayout = true; return here; }
    const kids = n.children ?? [];
    const active = n.type === "stack" ? (kids.find((c) => c.id === n.active) ?? kids[0]) : null;
    let any = false;
    for (const c of kids) if (visit(c, here && (!active || c === active))) any = true;
    return any;
  };
  let seen = false;
  try { seen = visit(layout(), true); } catch { return true; }
  return inLayout ? seen : true;
}

const base = (path) => (!path ? "" : path === home() ? "~" : path.replace(/[\\/]+$/, "").split(/[\\/]/).pop() || "/");

function ago(at, now) {
  const s = Math.max(0, Math.round((now - at) / 1000));
  if (s < 60) return "now";
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  return `${Math.floor(s / 86400)}d`;
}

export default class Herdshelf extends View {
  init(_props, cx) {
    this.items = [];
    this.root = null;
    this.key = null;
    this.on = null;
    this.loading = false;
    this.loadedAt = 0;
    this.watching = null;
    this.editor = true;
    if (checking()) return;
    cx.spawn(async (cx) => {
      this.editor = (await readTextFile(`${appHome()}/mods/${EDITOR}/mod.json`).catch(() => null)) !== null;
      cx.notify();
    });
    cx.timer.every(TICK, (cx) => this.tick(cx));
    this.tick(cx);
  }

  // While shown, reads the checkout when the focus moved to another one, and again when it's due
  // and the window can be seen: a covered or minimized window waits until it's back.
  tick(cx) {
    if (!shown()) return this.unwatch();
    const w = where();
    const key = JSON.stringify([w.cwd, w.on]);
    const due = Date.now() - this.loadedAt > EVERY && window()?.visible !== false;
    if (key !== this.key || due) this.load(w, key, cx);
  }

  load({ cwd, on }, key, cx) {
    if (this.loading) return;
    this.key = key;
    if (!cwd) {
      this.root = null;
      this.items = [];
      this.loadedAt = Date.now();
      return cx.notify();
    }
    this.loading = true;
    cx.spawn(async (cx) => {
      try {
        const got = await gather(cwd, on);
        if (this.key !== key) return;
        this.root = got.root;
        this.items = got.items;
        this.on = on;
        this.watch(got.root, on, cx);
      } catch {
        // The machine went away or git failed: keep what was shown, and try again when due.
      } finally {
        this.loading = false;
        this.loadedAt = Date.now();
        cx.notify();
      }
    });
  }

  // Reads again soon after anything under the checkout changes. This computer only: another
  // machine's checkout is read when due.
  watch(root, on, cx) {
    const id = on || !root ? null : root;
    if (this.watching?.id === id) return;
    this.unwatch();
    if (!id) return;
    const me = { id, handle: null };
    this.watching = me;
    cx.spawn(async (cx) => {
      try {
        while (this.watching === me) {
          me.handle = watchFolder(id);
          await me.handle;
          if (this.watching !== me) break;
          await cx.sleep(SETTLE);
          this.loadedAt = 0;
          this.tick(cx);
        }
      } catch {
        if (this.watching === me) this.watching = null;
      }
    });
  }

  unwatch() {
    const w = this.watching;
    this.watching = null;
    w?.handle?.cancel();
  }

  // As the Files panel opens one: the request in shared `file-editor.open`, then the tab's editor
  // focused, or one split in beside the focused pane.
  open(item, { keep = false, aside = false } = {}) {
    if (!this.editor) {
      if (this.on) return notify({ title: "Install file-editor to open files from another machine", level: "info", timeout: 3000 });
      exec(window()?.platform === "macos" ? "open" : "xdg-open", [item.abs]).catch(() => {});
      return;
    }
    const f = focused(), tab = f?.tab;
    if (!tab) return;
    const here = panes().filter((p) => p.tab === tab);
    const editor = here.find((p) => p.mod === EDITOR);
    const beside = here.find((p) => p.pane === f.pane) ?? here[0];
    if (!editor && !beside) return;
    setShared(`${EDITOR}.open`, { tab, path: item.abs, on: this.on, at: Date.now(), temporary: !keep, ...(aside ? { aside: true } : {}) });
    if (editor) run("pane.focus", { pane: editor.pane });
    else run("pane.split", { pane: beside.pane, direction: "right", mod: EDITOR, props: { tab } });
  }

  render() {
    const t = theme();
    const now = Date.now();
    const open = shared(`${EDITOR}.shown`)?.[focused()?.tab];
    const name = base(this.root);
    const head = h_flex()
      .id("shelf-head")
      .flex_none()
      .h(32)
      .px(14)
      .gap(6)
      .items_center()
      .child(div().font_medium().child("Artifacts"))
      .when(Boolean(name), (e) => e.child(div().flex_shrink(1).min_w(0).truncate().text_size(11.5).text_color(t.dim).child(name)))
      .child(div().flex_1())
      .when(this.items.length > 0, (e) => e.child(div().flex_none().text_size(11.5).text_color(t.dim).child(String(this.items.length))));
    const body = !this.key || (this.loading && !this.root && !this.items.length)
      ? this.empty(t, "Reading the worktree…")
      : !this.root
        ? this.empty(t, "Not in a git repository. The shelf follows the focused terminal's worktree.")
        : !this.items.length
          ? this.empty(t, "Nothing on the shelf yet. The plans, notes, screenshots and reports agents write in this worktree show up here, newest first.")
          : v_flex()
              .id("shelf-list")
              .flex_1()
              .min_h(0)
              .pb(6)
              .overflow_y_scrollbar()
              .children(this.items.map((item) => this.row(item, t, now, open?.path === item.abs && (open?.on ?? null) === this.on)));
    // 12.5 as the Changes panel beside it (Files takes 13): not the app's larger default.
    return v_flex().id("herdshelf").size_full().min_h(0).text_size(12.5).text_color(t.foreground).child(head).child(body);
  }

  empty(t, text) {
    return div().px(14).pt(4).text_size(12).text_color(t.dim).child(text);
  }

  row(item, t, now, current) {
    const k = KINDS[item.kind], s = STATE[item.state];
    const slash = item.path.lastIndexOf("/");
    const file = item.path.slice(slash + 1), dir = slash > 0 ? item.path.slice(0, slash) : "";
    return h_flex()
      .id(`shelf-${item.path}`)
      .flex_none()
      .h(24)
      .mx(6)
      .px(8)
      .gap(7)
      .items_center()
      .rounded(6)
      .cursor_pointer()
      .when(current, (e) => e.bg(t.selected))
      .when(!current, (e) => e.hover((h) => h.bg(t.hover)))
      .tooltip(`${item.path}\n${k.label} · ${s.label} · ${ago(item.at, now) === "now" ? "just now" : `${ago(item.at, now)} ago`}\nClick to open, twice to keep it open, Alt-click for the other side`)
      .on_click((e, cx) => {
        this.open(item, { keep: e.click_count > 1, aside: Boolean(e.modifiers?.alt) });
        cx.notify();
      })
      .child(svg(ICON(k.icon)).size(13).flex_none().text_color(t[k.color] ?? t.muted))
      .child(div().flex_initial().min_w(40).truncate().text_color(t.foreground).child(file))
      .child(div().flex_1().min_w(0).truncate().text_size(11).text_color(t.dim).child(dir))
      .child(div().flex_none().w(10).text_size(11).text_color(t[s.color] ?? t.dim).child(s.mark))
      .child(div().flex_none().min_w(24).text_size(10.5).text_color(t.dim).child(ago(item.at, now)));
  }
}
