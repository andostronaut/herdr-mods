// Herdpad: a space's notes, in the Pad panel. A space keeps its notes as Markdown files in
// `.herdpad/` in its folder, so the agents working there read and write them like any other file
// (in Claude Code, `@.herdpad/plan.md`). A `.gitignore` of `*` in that folder keeps them out of
// git: out of commits, Changes, Artifacts and Herdcrew's context. The panel lists the shown
// space's notes, newest first, each by its first heading. + Note names one and opens it in the
// file editor; a click opens one, @ copies its path for an agent's prompt, and × twice moves it to
// the Trash. Spaces on this computer only.
import { View, div, svg } from "gpui-kit";
import { h_flex, v_flex, InputState, Input } from "gpui-base";
import { spaces, panes, focused, exec, theme, layout, setShared, run, window, readTextFile, notify, appHome, checking } from "herdr";

const MOD = "herdpad";
const DIR = ".herdpad";
const EDITOR = "file-editor";
// The panel rereads the shown space's notes this often while it shows.
const TICK = 3000;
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

// A note's file name from what the person typed: lowercase words joined by dashes.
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

function ago(at, now) {
  const s = Math.max(0, Math.round((now - at) / 1000));
  if (s < 60) return "now";
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  return `${Math.floor(s / 86400)}d`;
}

export default class Herdpad extends View {
  init(_props, cx) {
    this.notes = [];
    this.key = null;
    this.titles = new Map();
    this.loading = false;
    this.adding = null;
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

  // The active space, and whether Pad can keep its notes: a folder on this computer.
  space() {
    const s = spaces().find((x) => x.active) ?? null;
    return { s, ok: Boolean(s?.folder && !s.machine) };
  }

  async reload(cx, force = false) {
    if (this.loading || (!force && !shown())) return;
    this.loading = true;
    try {
      const { s, ok } = this.space();
      const key = s ? `${s.id}|${s.folder}|${s.machine ?? ""}` : null;
      const notes = ok ? await this.list(s.folder) : [];
      if (key !== this.key) {
        this.adding = null;
        this.confirm = null;
      }
      const changed = key !== this.key || JSON.stringify(notes) !== JSON.stringify(this.notes);
      this.key = key;
      this.notes = notes;
      if (changed) cx.notify();
    } finally {
      this.loading = false;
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
    return notes.sort((a, b) => b.at - a.at);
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

  // + Note: the folder with its .gitignore, then the note with its heading (an existing one is
  // kept, never written over), opened in the editor.
  async create(name, cx) {
    const { s, ok } = this.space();
    const base = slug(name);
    if (!ok || !base) return;
    const dir = `${s.folder}/${DIR}`, abs = `${dir}/${base}.md`;
    const r = await exec("sh", [
      "-c",
      `mkdir -p "$1" && set -C && { [ -e "$1/.gitignore" ] || printf '%s\\n' '# Herdpad: the notes stay out of git.' '*' > "$1/.gitignore"; } && { [ -e "$2" ] || printf '# %s\\n\\n' "$3" > "$2"; }`,
      "sh",
      dir,
      abs,
      String(name).trim(),
    ]).catch(() => null);
    if (r?.code !== 0) {
      notify({ title: `Couldn't write the note in ${DIR}`, body: r?.stderr?.trim() || s.folder, level: "error", timeout: 5000 });
      return;
    }
    this.adding = null;
    await this.reload(cx, true);
    this.open({ abs });
  }

  // × twice: the note goes to the Trash, so a slip can be undone.
  async remove(note, cx) {
    this.confirm = null;
    const mac = window()?.platform === "macos";
    const r = await exec(mac ? "trash" : "gio", mac ? [note.abs] : ["trash", note.abs]).catch(() => null);
    if (r?.code !== 0) notify({ title: "Couldn't move the note to the Trash", body: r?.stderr?.trim() || note.abs, level: "error", timeout: 5000 });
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

  startAdding(cx) {
    const field = InputState.new({ placeholder: "Name the note", value: "" });
    field.on("submit", (_e, cx) => cx.spawn(async (cx) => this.create(field.value(), cx)));
    this.adding = field;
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
    const { s, ok } = this.space();
    const head = h_flex()
      .id("pad-head")
      .flex_none()
      .h(32)
      .px(14)
      .gap(6)
      .items_center()
      .child(div().font_medium().child("Pad"))
      .when(Boolean(s), (e) => e.child(div().flex_shrink(1).min_w(0).truncate().text_size(11.5).text_color(t.dim).child(s.name)))
      .child(div().flex_1())
      .when(this.notes.length > 0, (e) => e.child(div().flex_none().text_size(11.5).text_color(t.dim).child(String(this.notes.length))))
      .when(ok && !this.adding, (e) =>
        e.child(this.button(t, "pad-new", "+ Note", "A note for this space, which its agents can read", (cx) => this.startAdding(cx))),
      );
    const body = !s
      ? this.empty(t, "No space is shown.")
      : !ok
        ? this.empty(t, s.machine ? "Pad keeps notes for spaces on this computer." : "This space has no folder for notes.")
        : v_flex()
            .id("pad-list")
            .flex_1()
            .min_h(0)
            .overflow_y_scrollbar()
            .pb(8)
            .when(Boolean(this.adding), (e) => e.child(this.nameField(t)))
            .when(this.notes.length === 0 && !this.adding, (e) =>
              e.child(this.empty(t, `No notes in this space yet. + Note writes one, in ${DIR}/ in its folder, where its agents read it.`)),
            )
            .children(this.notes.map((n) => this.row(n, t, now)))
            .when(this.notes.length > 0, (e) =>
              e.child(
                div()
                  .px(14)
                  .pt(8)
                  .text_size(11)
                  .text_color(t.dim)
                  .child(`This space's agents read these in ${DIR}/. @ copies a note's path for a prompt.`),
              ),
            );
    return v_flex().id("herdpad").size_full().min_h(0).text_size(12.5).text_color(t.foreground).child(head).child(body);
  }

  empty(t, text) {
    return div().px(14).pt(4).text_size(12).text_color(t.dim).child(text);
  }

  // The name field: Enter makes the note, Escape or × leaves it.
  nameField(t) {
    const close = (cx) => {
      this.adding = null;
      cx.notify();
    };
    return h_flex()
      .mx(8)
      .mt(2)
      .mb(6)
      .gap(4)
      .items_center()
      .child(
        div()
          .id("pad-name")
          .flex_1()
          .min_w(0)
          .h(28)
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
          .child(Input.new(this.adding).h_full().w_full().text_size(12.5)),
      )
      .child(this.button(t, "pad-create", "Create", "Make the note (Enter)", (cx) => cx.spawn(async (cx) => this.create(this.adding?.value(), cx))))
      .child(this.button(t, "pad-cancel", "×", "Never mind (Escape)", close));
  }

  // A note: its title, its age, and under the pointer @ (copy its path) and × (to the Trash).
  row(n, t, now) {
    const sure = this.confirm === n.abs;
    const tools = sure || this.hovered === n.abs;
    return h_flex()
      .id(`pad-${n.file}`)
      .h(26)
      .mx(6)
      .px(8)
      .gap(6)
      .items_center()
      .rounded(6)
      .cursor_pointer()
      .hover((s) => s.bg(t.hover))
      .tooltip(`${DIR}/${n.file}`)
      .on_hover((hovered, cx) => {
        const next = hovered ? n.abs : this.hovered === n.abs ? null : this.hovered;
        if (next === this.hovered) return;
        this.hovered = next;
        if (!hovered && this.confirm === n.abs) this.confirm = null;
        cx.notify();
      })
      .on_click(() => this.open(n))
      .child(svg(ICON("notepad-text")).size(13).flex_none().text_color(t.dim))
      .child(div().flex_1().min_w(0).truncate().child(n.title))
      .when(tools, (e) =>
        e
          .child(
            this.button(t, `pad-copy-${n.file}`, "@", `Copy @${DIR}/${n.file}, to paste in an agent's prompt`, (cx) => {
              cx.write_to_clipboard(`@${DIR}/${n.file}`);
              notify({ title: `Copied @${DIR}/${n.file}`, level: "info", timeout: 2000 });
            }),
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
