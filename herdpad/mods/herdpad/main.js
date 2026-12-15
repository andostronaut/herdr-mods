// Herdpad: your notes, in the Pads panel, the same in every space: Markdown files in
// ~/.local/share/herdpad/. The panel lists them, pinned first (the latest pinned on top), then
// newest first, each by its first heading. + Note writes one named by the date (12-12-2026) and
// opens it in the file editor. Under the pointer a note offers Send (pick an agent: it gets the
// note as a prompt), @ (copy its path for a prompt), Rename (its file and heading), the pin
// (kept in .pins.json beside the notes) and × twice (to the Trash). This computer only.
import { View, div, svg } from "gpui-kit";
import { h_flex, v_flex, InputState, Input } from "gpui-base";
import { panes, agents, terminals, focused, exec, hc, theme, layout, setShared, run, window, readTextFile, writeTextFile, notify, home, appHome, checking } from "herdr";

const MOD = "herdpad";
const EDITOR = "file-editor";
// The panel rereads the notes this often while it shows.
const TICK = 3000;
// A note longer than this goes to an agent as its path, not its text.
const INLINE = 6000;
// The pinned file names, the latest pinned first, beside the notes.
const PINS = ".pins.json";
const ICON = (name) => `mods/${MOD}/${name}.svg`;
// Where the notes are: one folder for all of them, in the person's data folder.
const folder = () => `${home()}/.local/share/herdpad`;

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

// Today, day first: 12-12-2026.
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

const tilde = (path) => (path && path.startsWith(`${home()}/`) ? `~${path.slice(home().length)}` : path ?? "");

// The agents a note can go to, without sub-agents (their parent gets it): the one in view first,
// then by space and tab.
function targets() {
  const subs = new Set(terminals().filter((t) => t?.parent).map((t) => t.address));
  const here = focused()?.terminal ?? null;
  return agents()
    .filter((a) => !subs.has(a.address))
    .map((a) => ({ ...a, here: a.address === here }))
    .sort((a, b) => b.here - a.here || `${a.space_name}/${a.tab_name}`.localeCompare(`${b.space_name}/${b.tab_name}`));
}

export default class Herdpad extends View {
  init(_props, cx) {
    this.notes = [];
    this.titles = new Map();
    this.loading = false;
    this.again = false;
    this.renaming = null;
    this.sending = null;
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

  // A forced reload asked for while one runs (after + Note, say) runs as soon as it ends. While
  // Send's list is open it redraws every time, for the agents' states.
  async reload(cx, force = false) {
    if (this.loading) {
      if (force) this.again = true;
      return;
    }
    if (!force && !shown()) return;
    this.loading = true;
    try {
      const notes = await this.list(folder());
      const changed = JSON.stringify(notes) !== JSON.stringify(this.notes);
      this.notes = notes;
      if (changed || this.sending) cx.notify();
    } finally {
      this.loading = false;
      if (this.again) {
        this.again = false;
        cx.spawn(async (cx) => this.reload(cx, true));
      }
    }
  }

  // The notes, pinned first, then newest first: { file, abs, at, title, pin }.
  async list(dir) {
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
    return notes.sort((a, b) => (a.pin < 0) - (b.pin < 0) || (a.pin >= 0 ? a.pin - b.pin : b.at - a.at));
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
  async editPins(change) {
    const path = `${folder()}/${PINS}`;
    for (let tries = 0; tries < 2; tries++) {
      const text = await readTextFile(path).catch(() => null);
      let list = [];
      try {
        list = JSON.parse(text ?? "[]");
      } catch {}
      if (!Array.isArray(list)) list = [];
      const next = change(list.filter((x) => typeof x === "string"));
      if (JSON.stringify(next) === JSON.stringify(list)) return true;
      try {
        await writeTextFile(path, `${JSON.stringify(next, null, 2)}\n`, text);
        return true;
      } catch {}
    }
    return false;
  }

  async togglePin(note, cx) {
    const ok = await this.editPins((list) => (list.includes(note.file) ? list.filter((x) => x !== note.file) : [note.file, ...list]));
    if (!ok) notify({ title: "Couldn't pin the note", level: "error", timeout: 4000 });
    await this.reload(cx, true);
  }

  // + Note: one named by today's date (12-12-2026, then 12-12-2026-2…), never written over, then
  // opened in the editor. Rename names it later.
  async create(cx) {
    const r = await exec("sh", [
      "-c",
      `mkdir -p "$1" || exit 1; set -C; n=1; name="$2"; while [ -e "$1/$name.md" ]; do n=$((n + 1)); name="$2-$n"; done; ` +
        `printf '# %s\\n\\n' "$name" > "$1/$name.md" && printf '%s' "$1/$name.md"`,
      "sh",
      folder(),
      today(),
    ]).catch(() => null);
    if (r?.code !== 0 || !r.stdout) {
      notify({ title: "Couldn't write the note", body: r?.stderr?.trim() || tilde(folder()), level: "error", timeout: 5000 });
      return;
    }
    await this.reload(cx, true);
    this.open({ abs: r.stdout.trim() });
  }

  // Rename: the heading becomes the new name (written only over what was read) and the file its
  // slug (never over another note); an editor showing it follows the move, and so does its pin.
  async rename(note, name, cx) {
    const title = String(name ?? "").trim(), base = slug(title);
    this.renaming = null;
    cx.notify();
    if (!base) return;
    const text = await readTextFile(note.abs).catch(() => null);
    if (text === null) return void notify({ title: "Couldn't read the note", body: tilde(note.abs), level: "error", timeout: 4000 });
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
    const to = `${folder()}/${base}.md`;
    if (to !== note.abs) {
      const r = await exec("sh", ["-c", '[ -e "$2" ] && exit 3; mv -n "$1" "$2"', "sh", note.abs, to]).catch(() => null);
      if (r?.code === 3) notify({ title: `A note called ${base}.md is here already`, body: "Its heading changed; its file kept its name.", level: "error", timeout: 5000 });
      else if (r?.code !== 0) notify({ title: "Couldn't rename the note", body: r?.stderr?.trim() || tilde(note.abs), level: "error", timeout: 5000 });
      else {
        setShared(`${EDITOR}.moved`, { from: note.abs, to, on: null, at: Date.now() });
        if (note.pin >= 0) await this.editPins((list) => list.map((x) => (x === note.file ? `${base}.md` : x)));
      }
    }
    await this.reload(cx, true);
  }

  // Send: the note to the agent picked in Send's list, as a prompt, through hc send (which waits
  // for a draft the person left there). One waiting for the person (blocked) can't be picked:
  // never --force, which would answer its dialog. A working one gets it as its next prompt.
  async send(note, a, cx) {
    this.sending = null;
    cx.notify();
    const who = `${a.space_name} / ${a.tab_name || a.app || a.address}`;
    if (a.status === "blocked") return void notify({ title: `${who} is waiting for you`, body: "Answer it first: Send never types into a dialog.", level: "info", timeout: 4000 });
    const text = await readTextFile(note.abs).catch(() => null);
    if (text === null) return void notify({ title: "Couldn't read the note", body: tilde(note.abs), level: "error", timeout: 4000 });
    const body = text.trim();
    const prompt =
      body.length > INLINE
        ? `[herdpad] Your person sent you a note, too long to paste: read ${note.abs} ("${note.title}") and take it into account.`
        : `[herdpad] Your person sent you a note (it lives in ${note.abs}, where you can read it again or add to it):\n\n${body}`;
    const r = await hc(["send", a.address, prompt]).catch(() => null);
    if (r?.code === 0) notify({ title: `Sent "${note.title}" to ${who}`, level: "success", timeout: 3000 });
    else notify({ title: `Couldn't send it to ${who}`, body: r?.stderr?.trim() || undefined, level: "error", timeout: 4000 });
  }

  // × twice: the note goes to the Trash, so a slip can be undone.
  async remove(note, cx) {
    this.confirm = null;
    const mac = window()?.platform === "macos";
    const r = await exec(mac ? "trash" : "gio", mac ? [note.abs] : ["trash", note.abs]).catch(() => null);
    if (r?.code !== 0) notify({ title: "Couldn't move the note to the Trash", body: r?.stderr?.trim() || tilde(note.abs), level: "error", timeout: 5000 });
    else if (note.pin >= 0) await this.editPins((list) => list.filter((x) => x !== note.file));
    await this.reload(cx, true);
  }

  // As the Files panel opens a file: the request in shared `file-editor.open`, then the tab's editor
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
    this.sending = null;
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
    const head = h_flex()
      .id("pad-head")
      .flex_none()
      .h(32)
      .px(14)
      .gap(6)
      .items_center()
      .child(div().font_medium().child("Pads"))
      .child(div().flex_1())
      .when(this.notes.length > 0, (e) => e.child(div().flex_none().text_size(11.5).text_color(t.dim).child(String(this.notes.length))))
      .child(this.button(t, "pad-new", "+ Note", `A note named by today's date (${today()}); Rename names it`, (cx) => cx.spawn(async (cx) => this.create(cx))));
    const rows = [];
    for (const n of this.notes) {
      if (this.renaming?.abs === n.abs) rows.push(this.nameField(t));
      else rows.push(this.row(n, t, now));
      if (this.sending === n.abs) rows.push(this.picker(n, t));
    }
    const body = v_flex()
      .id("pad-list")
      .flex_1()
      .min_h(0)
      .overflow_y_scrollbar()
      .pb(8)
      .when(this.notes.length === 0, (e) =>
        e.child(this.empty(t, "No notes yet. + Note writes one, the same in every space; Send gives a note to an agent as a prompt.")),
      )
      .children(rows)
      .when(this.notes.length > 0, (e) =>
        e.child(
          div()
            .px(14)
            .pt(8)
            .text_size(11)
            .text_color(t.dim)
            .child(`Your notes, the same in every space, in ${tilde(folder())}. Send gives one to an agent as a prompt, @ copies its path, the pin keeps it on top.`),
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

  // Send's list, under the note: the open agents, the one in view first, each with its state; a
  // click sends the note to it. One waiting for the person can't be picked.
  picker(n, t) {
    const list = targets();
    const close = (cx) => {
      this.sending = null;
      cx.notify();
    };
    return v_flex()
      .mx(12)
      .mb(6)
      .p(4)
      .rounded(6)
      .border_1()
      .border_color(t.border)
      .bg(t.background)
      .child(
        h_flex()
          .h(22)
          .pl(6)
          .gap(6)
          .items_center()
          .text_size(11)
          .text_color(t.dim)
          .child(div().flex_1().min_w(0).truncate().child(`Send "${n.title}" to`))
          .child(this.button(t, `pad-to-close-${n.file}`, "×", "Never mind", close)),
      )
      .when(list.length === 0, (e) => e.child(div().px(6).py(4).text_size(11.5).text_color(t.dim).child("No agent is open.")))
      .children(
        list.map((a) => {
          const blocked = a.status === "blocked";
          const where = `${a.space_name} · ${a.tab_name || a.app || a.address}`;
          return h_flex()
            .id(`pad-to-${n.file}-${a.address}`)
            .h(24)
            .px(6)
            .gap(7)
            .items_center()
            .rounded(5)
            .text_size(12)
            .tooltip(blocked ? "Waiting for you: answer it first" : `Send it to ${where}`)
            .when(!blocked, (e) =>
              e.cursor_pointer().hover((s) => s.bg(t.hover)).on_click((_e, cx) => cx.spawn(async (cx) => this.send(n, a, cx))),
            )
            .child(div().size(6).flex_none().rounded_full().bg(t[a.status] ?? t.dim))
            .child(div().flex_1().min_w(0).truncate().text_color(blocked ? t.dim : t.foreground).child(where))
            .child(div().flex_none().text_size(10.5).text_color(t.dim).child(a.here ? "in view" : a.status));
        }),
      );
  }

  // A note: its icon (a pin, in `accent`, when pinned), title and age; under the pointer (or while
  // its Send list is open), Send, @, Rename, the pin and × instead of the age.
  row(n, t, now) {
    const sure = this.confirm === n.abs;
    const tools = sure || this.hovered === n.abs || this.sending === n.abs;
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
                this.button(t, `pad-send-${n.file}`, "Send", "Pick an agent to send this note to, as a prompt", (cx) => {
                  this.sending = this.sending === n.abs ? null : n.abs;
                  this.confirm = null;
                  cx.notify();
                }),
              )
              .child(
                this.button(t, `pad-copy-${n.file}`, "@", "Copy its path with an @, to paste in an agent's prompt", (cx) => {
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
                this.sending = null;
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
