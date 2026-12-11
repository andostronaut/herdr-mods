// Herdpad: a repository's notes, in the Pad panel, shared by all its worktrees: Markdown files in
// `.herdpad/` in its main checkout, found from the focused pane's folder (its git common dir),
// else from Herdrail's space-to-repository map, else (outside git) the active space's folder. The
// agents working in any of its worktrees read and write them like any file, by their full path.
// A `.gitignore` of `*` in that folder keeps them out of git: out of commits, Changes, Artifacts
// and Herdcrew's context. The panel lists the notes, pinned first, then newest first, each by its
// first heading. + Note writes one named by the date (11-12-2026) and opens it in the file editor.
// Under the pointer a note offers Send (to every agent working in the repository, as a prompt), @
// (copy its path for a prompt), Rename (its file and heading), the pin (pinned notes come first,
// kept in `.herdpad/.pins.json`) and × twice (to the Trash). Folders on this computer only.
import { View, div, svg } from "gpui-kit";
import { h_flex, v_flex, InputState, Input } from "gpui-base";
import { spaces, panes, agents, terminals, focused, exec, hc, theme, layout, setShared, run, window, readTextFile, writeTextFile, notify, shared, home, appHome, checking } from "herdr";

const MOD = "herdpad";
const DIR = ".herdpad";
const EDITOR = "file-editor";
// The panel rereads the shown space's notes this often while it shows.
const TICK = 3000;
// A note longer than this goes to the agents as its path, not its text.
const INLINE = 6000;
// The pinned notes' file names, the latest pinned first, beside the notes.
const PINS = ".pins.json";
const ICON = (name) => `mods/${MOD}/${name}.svg`;

// Whether the panel shows: nothing above it hidden, and it the chosen child of every stack. A
// copy outside the layout tree (a pane) always shows.
function shown() {
  let inLayout = false;
  const visit = (n, open) => {
    if (!n || typeof n !== "object") return false;
    const here = open && !n.hidden;
    if (n.content?.mod === MOD) {
      inLayout = true;
      return here;
    }
    const kids = n.children ?? [];
    const active = n.type === "stack" ? (kids.find((k) => k.id === n.active) ?? kids[0]) : null;
    let any = false;
    for (const k of kids) if (visit(k, here && (!active || k === active))) any = true;
    return any;
  };
  let seen = false;
  try {
    seen = visit(layout(), true);
  } catch {
    return true;
  }
  return inLayout ? seen : true;
}

// A note's file name from its name: lowercase words joined by dashes.
const slug = (s) =>
  String(s ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\.md$/, "")
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^[-.]+|[-.]+$/g, "")
    .slice(0, 60);

// Today, day first: 11-12-2026.
function today() {
  const d = new Date(), two = (n) => String(n).padStart(2, "0");
  return `${two(d.getDate())}-${two(d.getMonth() + 1)}-${d.getFullYear()}`;
}

function ago(at, now) {
  const s = Math.max(0, Math.round((now - at) / 1000));
  if (s < 60) return "now";
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  return `${Math.floor(s / 86400)}d`;
}

// The focused pane's folder and machine, as Herdshelf and Herdline find them, and the active space.
function where() {
  const f = focused(), space = spaces().find((s) => s.active);
  const pane = f?.pane ? panes().find((p) => p.pane === f.pane) : null;
  const on = f?.pane === null ? (f.terminal?.includes("/") ? f.terminal.split("/")[0] : null) : space?.machine ?? null;
  return { cwd: pane?.cwd ?? f?.cwd ?? space?.folder ?? null, space, on: on ?? null };
}

const base = (path) => (!path ? "" : path === home() ? "~" : path.replace(/[\\/]+$/, "").split(/[\\/]/).pop() || "/");
const tilde = (path) => (path && path.startsWith(`${home()}/`) ? `~${path.slice(home().length)}` : path ?? "");
// A repository's main checkout from its common git dir (a bare repository keeps its notes inside).
const mainOf = (common) => common.replace(/\/\.git\/?$/, "");

// Agents, without sub-agents (their parent gets the note), with their pane's folder.
function working() {
  const subs = new Set(terminals().filter((t) => t?.parent).map((t) => t.address));
  const cwd = new Map(panes().map((p) => [p.pane, p.cwd]));
  return agents().filter((a) => !subs.has(a.address)).map((a) => ({ ...a, cwd: cwd.get(a.pane) ?? null }));
}

export default class Herdpad extends View {
  init(_props, cx) {
    this.notes = [];
    this.key = null;
    this.place = { root: null, repo: null, space: null, on: null };
    this.repos = new Map();
    this.reach = 0;
    this.titles = new Map();
    this.loading = false;
    this.renaming = null;
    this.confirm = null;
    this.hovered = null;
    this.editor = true;
    if (checking()) return;
    cx.spawn(async () => {
      this.editor = (await readTextFile(`${appHome()}/mods/${EDITOR}/mod.json`).catch(() => null)) !== null;
    });
    cx.spawn(async (cx) => this.reload(cx, true));
    cx.timer.every(TICK, (cx) => cx.spawn(async (cx) => this.reload(cx)));
  }

  // A folder's repository, its common git dir (shared by its worktrees), or null outside git;
  // asked once per folder, from the checkout's top, where a relative answer is relative to.
  async repoOf(dir) {
    if (!dir) return null;
    if (!this.repos.has(dir)) {
      const r = await exec("sh", [
        "-c",
        // Each step checked: outside git, `cd ""` would succeed and name the folder itself.
        'cd "$1" 2>/dev/null || exit 1; top=$(git rev-parse --show-toplevel 2>/dev/null) && [ -n "$top" ] && cd "$top" || exit 1; ' +
          'common=$(git rev-parse --git-common-dir 2>/dev/null) && [ -n "$common" ] && cd "$common" && pwd -P',
        "sh",
        dir,
      ]).catch(() => null);
      this.repos.set(dir, r?.code === 0 ? r.stdout.trim() || null : null);
    }
    return this.repos.get(dir);
  }

  // Where the notes are: the repository of the focused pane's folder; else the one Herdrail maps
  // the active space to (shared `herdrail.space-parents`, for a space whose pane stands elsewhere);
  // else, outside git, the space's folder. None for a pane on another machine.
  async locate() {
    const { cwd, space, on } = where();
    const id = space?.id ?? null;
    if (on) return { root: null, repo: null, space: id, on };
    let repo = await this.repoOf(cwd);
    if (!repo && id) {
      try {
        const [machine, common] = JSON.parse(shared("herdrail.space-parents")?.[id]?.key ?? "null") ?? [];
        if (!machine && typeof common === "string") repo = await this.repoOf(mainOf(common));
      } catch {}
    }
    if (repo) return { root: mainOf(repo), repo, space: id, on: null };
    return { root: space?.folder ?? cwd, repo: null, space: id, on: null };
  }

  // The agents working there: in a repository, those whose pane's folder is in any of its
  // worktrees; outside git, those of the active space.
  async agentsAt(place) {
    const all = working();
    if (!place.repo) return all.filter((a) => a.space === place.space);
    const out = [];
    for (const a of all) if ((await this.repoOf(a.cwd)) === place.repo) out.push(a);
    return out;
  }

  // A forced reload asked for while one runs (after + Note, say) runs as soon as it ends.
  async reload(cx, force = false) {
    if (this.loading) {
      if (force) this.again = true;
      return;
    }
    if (!force && !shown()) return;
    this.loading = true;
    try {
      const place = await this.locate();
      const key = place.on ? `on:${place.on}` : place.root;
      const notes = place.root ? await this.list(place.root) : [];
      const reach = place.root ? (await this.agentsAt(place)).length : 0;
      if (reach !== this.reach) cx.notify();
      this.reach = reach;
      this.place = place;
      if (key !== this.key) {
        this.renaming = null;
        this.confirm = null;
      }
      const changed = key !== this.key || JSON.stringify(notes) !== JSON.stringify(this.notes);
      this.key = key;
      this.notes = notes;
      if (changed) cx.notify();
    } finally {
      this.loading = false;
      if (this.again) {
        this.again = false;
        cx.spawn(async (cx) => this.reload(cx, true));
      }
    }
  }

  // The folder's notes, newest first: { file, abs, at, title }, titled by their first heading.
  async list(folder) {
    const dir = `${folder}/${DIR}`;
    const mtime = window()?.platform === "linux" ? 'stat -c %Y "$f"' : 'stat -f %m "$f"';
    const r = await exec("sh", [
      "-c",
      `cd "$1" 2>/dev/null || exit 0; for f in *.md; do [ -f "$f" ] && printf '%s\\t%s\\n' "$(${mtime})" "$f"; done`,
      "sh",
      dir,
    ]).catch(() => null);
    if (!r || r.code !== 0) return [];
    const notes = [];
    for (const line of r.stdout.split("\n")) {
      const tab = line.indexOf("\t");
      if (tab < 1) continue;
      const file = line.slice(tab + 1), abs = `${dir}/${file}`, at = Number(line.slice(0, tab)) * 1000;
      notes.push({ file, abs, at, title: await this.title(abs, at, file) });
    }
    const pins = await this.pins(dir);
    for (const n of notes) n.pin = pins.indexOf(n.file);
    // Pinned first, the latest pinned on top; then the rest, newest first.
    return notes.sort((a, b) => (a.pin < 0) - (b.pin < 0) || (a.pin >= 0 ? a.pin - b.pin : b.at - a.at));
  }

  // The pinned file names, or none.
  async pins(dir) {
    const text = await readTextFile(`${dir}/${PINS}`).catch(() => null);
    try {
      const list = JSON.parse(text ?? "[]");
      return Array.isArray(list) ? list.filter((x) => typeof x === "string") : [];
    } catch {
      return [];
    }
  }

  // Changes the pins, written only over what was read (once more if they changed meanwhile).
  async editPins(dir, change) {
    for (let tries = 0; tries < 2; tries++) {
      const text = await readTextFile(`${dir}/${PINS}`).catch(() => null);
      let list = [];
      try {
        list = JSON.parse(text ?? "[]");
      } catch {}
      if (!Array.isArray(list)) list = [];
      const next = change(list.filter((x) => typeof x === "string"));
      if (JSON.stringify(next) === JSON.stringify(list)) return true;
      try {
        await writeTextFile(`${dir}/${PINS}`, `${JSON.stringify(next, null, 2)}\n`, text);
        return true;
      } catch {}
    }
    return false;
  }

  async togglePin(note, cx) {
    const dir = note.abs.slice(0, note.abs.lastIndexOf("/"));
    const ok = await this.editPins(dir, (list) => (list.includes(note.file) ? list.filter((x) => x !== note.file) : [note.file, ...list]));
    if (!ok) notify({ title: "Couldn't pin the note", level: "error", timeout: 4000 });
    await this.reload(cx, true);
  }

  // A note's first heading, read again only when the file changed.
  async title(abs, at, file) {
    const known = this.titles.get(abs);
    if (known?.at === at) return known.title;
    const text = await readTextFile(abs).catch(() => null);
    const first = (text ?? "").split("\n").find((l) => l.trim()) ?? "";
    const title = first.match(/^#{1,6}\s+(.+)/)?.[1]?.trim() || file.replace(/\.md$/, "");
    this.titles.set(abs, { at, title });
    return title;
  }

  // + Note: one named by today's date (11-12-2026, then 11-12-2026-2…), in the folder with its
  // .gitignore, never written over, then opened in the editor. Rename names it later.
  async create(cx) {
    const place = await this.locate();
    if (!place.root) return;
    const dir = `${place.root}/${DIR}`, date = today();
    const r = await exec("sh", [
      "-c",
      `mkdir -p "$1" && set -C && { [ -e "$1/.gitignore" ] || printf '%s\\n' '# Herdpad: the notes stay out of git.' '*' > "$1/.gitignore"; } && ` +
        `n=1; name="$2"; while [ -e "$1/$name.md" ]; do n=$((n + 1)); name="$2-$n"; done; printf '# %s\\n\\n' "$name" > "$1/$name.md" && printf '%s' "$1/$name.md"`,
      "sh",
      dir,
      date,
    ]).catch(() => null);
    if (r?.code !== 0 || !r.stdout) {
      notify({ title: `Couldn't write the note in ${DIR}`, body: r?.stderr?.trim() || place.root, level: "error", timeout: 5000 });
      return;
    }
    await this.reload(cx, true);
    this.open({ abs: r.stdout.trim() });
  }

  // Rename: the heading becomes the new name (written only over what was read) and the file its
  // slug (never over another note); an editor showing it follows the move.
  async rename(note, name, cx) {
    const title = String(name ?? "").trim(), base = slug(title);
    this.renaming = null;
    cx.notify();
    if (!base) return;
    const text = await readTextFile(note.abs).catch(() => null);
    if (text === null) return void notify({ title: "Couldn't read the note", body: note.abs, level: "error", timeout: 4000 });
    const lines = text.split("\n"), i = lines.findIndex((l) => l.trim());
    if (i >= 0 && /^#{1,6}\s/.test(lines[i])) lines[i] = `# ${title}`;
    else lines.unshift(`# ${title}`, "");
    const next = lines.join("\n");
    if (next !== text) {
      try {
        await writeTextFile(note.abs, next, text);
      } catch {
        return void notify({ title: "The note changed meanwhile: rename it again", level: "error", timeout: 4000 });
      }
    }
    const to = `${note.abs.slice(0, note.abs.lastIndexOf("/") + 1)}${base}.md`;
    if (to !== note.abs) {
      const r = await exec("sh", ["-c", '[ -e "$2" ] && exit 3; mv -n "$1" "$2"', "sh", note.abs, to]).catch(() => null);
      if (r?.code === 3) notify({ title: `A note called ${base}.md is here already`, body: "Its heading changed; its file kept its name.", level: "error", timeout: 5000 });
      else if (r?.code !== 0) notify({ title: "Couldn't rename the note", body: r?.stderr?.trim() || note.abs, level: "error", timeout: 5000 });
      else {
        setShared(`${EDITOR}.moved`, { from: note.abs, to, on: null, at: Date.now() });
        const dir = note.abs.slice(0, note.abs.lastIndexOf("/")), file = to.slice(to.lastIndexOf("/") + 1);
        if (note.pin >= 0) await this.editPins(dir, (list) => list.map((x) => (x === note.file ? file : x)));
      }
    }
    await this.reload(cx, true);
  }

  // Send: the note to every agent working in its worktree (`agentsAt`), as a prompt, through hc send (which waits for a
  // draft the person left there). One waiting for the person (blocked) is left alone: never
  // --force, which would answer its dialog. A working one gets it as its next prompt.
  async send(note, cx) {
    const place = await this.locate();
    const list = place.root ? await this.agentsAt(place) : [];
    if (!list.length) return void notify({ title: `No agent works in ${base(place.root) || "this folder"} to send it to`, level: "info", timeout: 3000 });
    const text = await readTextFile(note.abs).catch(() => null);
    if (text === null) return void notify({ title: "Couldn't read the note", body: note.abs, level: "error", timeout: 4000 });
    const path = note.abs;
    const body = text.trim();
    const prompt =
      body.length > INLINE
        ? `[herdpad] Your person sent you a note, too long to paste: read ${path} ("${note.title}") and take it into account.`
        : `[herdpad] Your person sent you a note (it lives in ${path}, where you can read it again or add to it):\n\n${body}`;
    const sent = [], skipped = [];
    for (const a of list) {
      const who = a.tab_name || a.space_name || a.address;
      if (a.status === "blocked") {
        skipped.push(who);
        continue;
      }
      const r = await hc(["send", a.address, prompt]).catch(() => null);
      (r?.code === 0 ? sent : skipped).push(who);
    }
    const names = (xs) => (xs.length === 1 ? xs[0] : `${xs.length} agents`);
    if (sent.length) notify({ title: `Sent "${note.title}" to ${names(sent)}`, body: skipped.length ? `Not to ${skipped.join(", ")}: waiting for you, or out of reach.` : undefined, level: "success", timeout: 3500 });
    else notify({ title: "Not sent", body: `${skipped.join(", ")}: waiting for you, or out of reach.`, level: "info", timeout: 4000 });
    cx.notify();
  }

  // × twice: the note goes to the Trash, so a slip can be undone.
  async remove(note, cx) {
    this.confirm = null;
    const mac = window()?.platform === "macos";
    const r = await exec(mac ? "trash" : "gio", mac ? [note.abs] : ["trash", note.abs]).catch(() => null);
    if (r?.code !== 0) notify({ title: "Couldn't move the note to the Trash", body: r?.stderr?.trim() || note.abs, level: "error", timeout: 5000 });
    else if (note.pin >= 0) await this.editPins(note.abs.slice(0, note.abs.lastIndexOf("/")), (list) => list.filter((x) => x !== note.file));
    await this.reload(cx, true);
  }

  // As Herdshelf opens a file: the request in shared `file-editor.open`, then the tab's editor
  // focused, or one split in beside the focused pane. Kept, not a preview: a note is for writing.
  open(note) {
    if (!this.editor) {
      exec(window()?.platform === "macos" ? "open" : "xdg-open", [note.abs]).catch(() => {});
      return;
    }
    const f = focused(), tab = f?.tab;
    if (!tab) return;
    const here = panes().filter((p) => p.tab === tab);
    const editor = here.find((p) => p.mod === EDITOR);
    const beside = here.find((p) => p.pane === f.pane) ?? here[0];
    if (!editor && !beside) return;
    setShared(`${EDITOR}.open`, { tab, path: note.abs, on: null, at: Date.now(), temporary: false });
    if (editor) run("pane.focus", { pane: editor.pane });
    else run("pane.split", { pane: beside.pane, direction: "right", mod: EDITOR, props: { tab } });
  }

  startRename(note, cx) {
    const field = InputState.new({ placeholder: "Name the note", value: note.title });
    field.on("submit", (_e, cx) => cx.spawn(async (cx) => this.rename(note, field.value(), cx)));
    this.renaming = { abs: note.abs, field };
    this.confirm = null;
    cx.notify();
    cx.timer.after(60, () => field.focus());
  }

  button(t, id, label, tip, onClick, { danger = false } = {}) {
    return h_flex()
      .id(id)
      .flex_none()
      .h(22)
      .px(7)
      .items_center()
      .rounded(6)
      .text_size(11.5)
      .text_color(danger ? t.ansi1 ?? t.blocked : t.muted)
      .cursor_pointer()
      .hover((s) => s.bg(t.hover).text_color(danger ? t.ansi1 ?? t.blocked : t.foreground))
      .tooltip(tip)
      .on_click((_e, cx) => {
        cx.stop_propagation();
        onClick(cx);
      })
      .child(label);
  }

  render() {
    const t = theme();
    const now = Date.now();
    const { root, on } = this.place;
    const head = h_flex()
      .id("pad-head")
      .flex_none()
      .h(32)
      .px(14)
      .gap(6)
      .items_center()
      .child(div().font_medium().child("Pad"))
      .when(Boolean(root), (e) => e.child(div().flex_shrink(1).min_w(0).truncate().text_size(11.5).text_color(t.dim).tooltip(root).child(base(root))))
      .child(div().flex_1())
      .when(this.notes.length > 0, (e) => e.child(div().flex_none().text_size(11.5).text_color(t.dim).child(String(this.notes.length))))
      .when(Boolean(root), (e) =>
        e.child(this.button(t, "pad-new", "+ Note", `A note named by today's date (${today()}); Rename names it`, (cx) => cx.spawn(async (cx) => this.create(cx)))),
      );
    const body = on
      ? this.empty(t, "Pad keeps notes for folders on this computer.")
      : !root
        ? this.empty(t, "No folder in view.")
        : v_flex()
            .id("pad-list")
            .flex_1()
            .min_h(0)
            .overflow_y_scrollbar()
            .pb(8)
            .when(this.notes.length === 0, (e) =>
              e.child(this.empty(t, this.place.repo
                ? `No notes in ${base(root)} yet. + Note writes one, in ${DIR}/ in its main checkout, shared by all its worktrees and their agents.`
                : `No notes in ${base(root)} yet. + Note writes one, in ${DIR}/ in this folder, where the agents working there read it.`)),
            )
            .children(this.notes.map((n) => (this.renaming?.abs === n.abs ? this.nameField(t) : this.row(n, t, now))))
            .when(this.notes.length > 0, (e) =>
              e.child(
                div()
                  .px(14)
                  .pt(8)
                  .text_size(11)
                  .text_color(t.dim)
                  .child(this.place.repo
                    ? `Every worktree of ${base(root)} shares these. Send gives one to the agents working in them as a prompt, @ copies its path, the pin keeps it on top.`
                    : `The agents working in ${base(root)} read these in ${DIR}/. Send gives one to them as a prompt, @ copies its path, the pin keeps it on top.`),
              ),
            );
    return v_flex().id("herdpad").size_full().min_h(0).text_size(12.5).text_color(t.foreground).child(head).child(body);
  }

  empty(t, text) {
    return div().px(14).pt(4).text_size(12).text_color(t.dim).child(text);
  }

  // The rename field, in the note's place: Enter renames, Escape or × leaves it.
  nameField(t) {
    const { field, abs } = this.renaming;
    const note = this.notes.find((n) => n.abs === abs);
    const close = (cx) => {
      this.renaming = null;
      cx.notify();
    };
    return h_flex()
      .mx(6)
      .my(1)
      .gap(4)
      .items_center()
      .child(
        div()
          .id("pad-name")
          .flex_1()
          .min_w(0)
          .h(26)
          .px(8)
          .flex()
          .items_center()
          .rounded(6)
          .border_1()
          .border_color(t.input ?? t.border)
          .bg(t.surface ?? t.background)
          .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
          .on_key_down((e, cx) => {
            if (e.key === "escape") close(cx);
          })
          .child(Input.new(field).h_full().w_full().text_size(12.5)),
      )
      .child(this.button(t, "pad-rename-ok", "Rename", "Rename the note (Enter)", (cx) => note && cx.spawn(async (cx) => this.rename(note, field.value(), cx))))
      .child(this.button(t, "pad-rename-cancel", "×", "Never mind (Escape)", close));
  }

  // A note: its icon (a pin, in `accent`, when pinned), title and age; under the pointer, Send, @,
// Rename, the pin and × instead of the age.
  row(n, t, now) {
    const sure = this.confirm === n.abs;
    const tools = sure || this.hovered === n.abs;
    const { root } = this.place;
    const count = this.reach;
    return h_flex()
      .id(`pad-${n.file}`)
      .h(26)
      .mx(6)
      .px(8)
      .gap(4)
      .items_center()
      .rounded(6)
      .cursor_pointer()
      .hover((st) => st.bg(t.hover))
      .tooltip(tilde(n.abs))
      .on_hover((hovered, cx) => {
        const next = hovered ? n.abs : this.hovered === n.abs ? null : this.hovered;
        if (next === this.hovered) return;
        this.hovered = next;
        if (!hovered && this.confirm === n.abs) this.confirm = null;
        cx.notify();
      })
      .on_click(() => this.open(n))
      .child(svg(ICON(n.pin >= 0 ? "pin" : "notepad-text")).size(13).flex_none().mr(2).text_color(n.pin >= 0 ? t.accent : t.dim))
      .child(div().flex_1().min_w(0).truncate().child(n.title))
      .when(tools, (e) =>
        e
          .when(!sure, (e) =>
            e
              .child(
                this.button(
                  t,
                  `pad-send-${n.file}`,
                  "Send",
                  count ? `Send this note to the ${count === 1 ? "agent" : `${count} agents`} working in ${base(root)}, as a prompt` : `No agent works in ${base(root)}`,
                  (cx) => cx.spawn(async (cx) => this.send(n, cx)),
                ),
              )
              .child(
                this.button(t, `pad-copy-${n.file}`, "@", `Copy its path with an @, to paste in an agent's prompt`, (cx) => {
                  cx.write_to_clipboard(`@${n.abs}`);
                  notify({ title: `Copied @${tilde(n.abs)}`, level: "info", timeout: 2500 });
                }),
              )
              .child(this.button(t, `pad-ren-${n.file}`, "Rename", "Rename the note: its heading and its file", (cx) => this.startRename(n, cx)))
              .child(
                this.button(
                  t,
                  `pad-pin-${n.file}`,
                  svg(ICON("pin")).size(12).text_color(n.pin >= 0 ? t.accent : t.muted),
                  n.pin >= 0 ? "Unpin" : "Pin it at the top",
                  (cx) => cx.spawn(async (cx) => this.togglePin(n, cx)),
                ),
              ),
          )
          .child(
            this.button(t, `pad-del-${n.file}`, sure ? "Delete?" : "×", sure ? "Move it to the Trash" : "Delete the note", (cx) => {
              if (!sure) {
                this.confirm = n.abs;
                cx.notify();
                return;
              }
              cx.spawn(async (cx) => this.remove(n, cx));
            }, { danger: sure }),
          ),
      )
      .when(!tools, (e) => e.child(div().flex_none().text_size(10.5).text_color(t.dim).child(ago(n.at, now))));
  }
}
