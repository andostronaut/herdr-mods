# Herdpad

The person's notes, the same in every space, listed in a side panel and handed to an agent on
demand: Markdown files in `~/.local/share/herdpad/`. The person asked for a Pad button beside the
other panels, notes an agent can get, as many as they like; then a Send button, new notes named by
the date (`01-01-2026`) to rename later, and pinning. Notes kept per space, then per worktree, then
per repository each confused which notes showed where; with Send, a note needn't live where an
agent works, so they became one global set, sent to the agent picked. On 2026-12-13 they asked for
the plural: the button and the header say Pads.

## What you see

- **Header**, 32px, 14px in: `Pads` in medium weight, the number of notes at the right in 11.5px
  `dim`, then `+ Note` (a 22px button, 7px in, rounded 6, 11.5px `muted`, `hover` and
  `foreground` under the pointer; its tooltip names today's date). The panel's text is 12.5px.
- **A row per note**, 26px, 6px in from the panel's sides, 8px padding, rounded 6, `hover` under
  the pointer: Lucide's `notepad-text` at 13px in `dim` (its `pin` in `accent` when pinned), the
  title (its first heading, else the file's name), and its age in 10.5px `dim` (`now`, `4m`,
  `3h`, `2d`). Pinned notes come first, the latest pinned on top, then the rest, newest first.
  Under the pointer, or while its Send list is open, the age gives way to `Send`, `@`, `Rename`,
  the pin (12px, `accent` when pinned) and `×`; after `×`, `Delete?` in `ansi1` alone. The row's
  tooltip is its path, from `~`.
- **Send's list**, under its note, 12px in, 4px padding, rounded 6, a `border` line on
  `background`: `Send "<title>" to` in 11px `dim` and `×`, then a 24px row per open agent, the
  one in view first, then by space and tab: a 6px dot in its state's color, `<space> · <tab>` in
  12px, and `in view` or its state in 10.5px `dim`. A `blocked` agent is `dim` and can't be
  picked (tooltip `Waiting for you: answer it first`). None: `No agent is open.`
- **The rename field**, in the note's place, 6px in: a 26px box, rounded 6, `input` border on
  `surface` (or `background`), holding the title, focused; then `Rename` and `×`.
- **Under the list**, 11px `dim`: `Your notes, the same in every space, in
  ~/.local/share/herdpad. Send gives one to an agent as a prompt, @ copies its path, the pin keeps
  it on top.` With none: `No notes yet. + Note writes one, the same in every space; Send gives a
  note to an agent as a prompt.` in 12px `dim`.

## How it behaves

- **The notes** are `~/.local/share/herdpad/*.md`, read at once and every 3 s while the panel
  shows (`shown()`, a walk of `layout()` to its block): `sh -c 'cd "$1" && for f in *.md; do [ -f
  "$f" ] && printf "%s\t%s\n" "$(stat -f %m "$f")" "$f"; done'` (`stat -c %Y` on Linux), then each
  note's first non-empty line with `readTextFile`, read again only when its time changed; `#
  Title` (any heading level) gives the title, else the file's name without `.md`. It redraws when
  the list changed, and every time while a Send list is open (the agents' states). A forced reload
  asked for while one runs (after + Note) runs as soon as it ends.
- **+ Note**, no question asked: one `sh` that `mkdir -p`s the folder, picks today's date, day
  first (`12-12-2026`), adding `-2`, `-3`… while that file exists, and writes the note with `set
  -C` (`# <name>` and a blank line), printing its path. Then the list is read again and the note
  opened.
- **Opening** is the Files panel's way: the request `{tab, path, on: null, at, temporary: false}`
  in shared `file-editor.open`, then the tab's editor focused, or one split in to the right of the
  focused pane (`pane.split`, `mod: "file-editor"`). Without `mods/file-editor/mod.json`, `open`
  (macOS) or `xdg-open`.
- **Send** opens the list; a click on an agent sends: the agents are `agents()` without sub-agents
  (`terminals()` with a `parent`), the focused terminal's first. The prompt is `[herdpad] Your
  person sent you a note (it lives in <full path>, where you can read it again or add to it):`, a
  blank line and the note's text; over 6000 characters, `[herdpad] Your person sent you a note,
  too long to paste: read <full path> ("<title>") and take it into account.` It goes through `hc
  send <address> <prompt>`, which waits for a draft the person left there; never `--force`,
  which would answer a dialog. A toast says it went, or why not.
- **@** writes `@<full path>` to the clipboard (`cx.write_to_clipboard`) and says so in a toast.
- **Rename**: an `InputState` holding the title; Enter (`submit`) or `Rename` renames, Escape or
  `×` leaves it. The first non-empty line becomes `# <name>` if it is a heading (else the heading
  is added on top), written with `writeTextFile` only over the text it read (else `The note
  changed meanwhile: rename it again`). Then the file moves to the name's slug (lowercase, accents
  dropped, runs of anything but `a-z 0-9 . _ -` turned into `-`, trimmed, 60 at most) with `mv
  -n`, unless a note has that name (`A note called … is here already`, its heading changed all
  the same); `file-editor.moved` `{from, to, on: null, at}` lets an open editor follow, and the pin
  follows the file.
- **The pin**: `~/.local/share/herdpad/.pins.json`, the pinned file names as a JSON array, the
  latest pinned first, written with `writeTextFile` only over what was read (read again and tried
  once more if it changed meanwhile). Pinning puts the file first, unpinning takes it out; a
  rename puts the new name in its place, a deletion takes it out; names with no file are skipped.
- **×** asks once (`Delete?`), then `trash <file>` (macOS) or `gio trash <file>`; a failure says
  so in a toast. Leaving the row drops the question.

## Built from

```text
herdpad/
  RECIPE.md  README.md  preview.png
  mods/herdpad/
    mod.json  main.js  notepad-text.svg  pin.svg  square-text.svg  LICENSE-lucide.txt
```

`mod.json`: `{ "place": "none", "title": "Herdpad" }`. One block, `{ "mod": "herdpad" }`. In
Herdgrid it's `pad`, last in the `panel-body` stack, behind the tab bar's last button `{id: "pad",
label: "Pads", icon: "mods/herdpad/square-text.svg", group: "panels", action: {type: "panel",
container: "panel", stack: "panel-body", target: "pad"}}`, after Automations.

- `main.js`: `panes`, `agents`, `terminals`, `focused`, `exec`, `hc`, `theme`, `layout`,
  `setShared`, `run`, `window`, `readTextFile`, `writeTextFile`, `notify`, `home`, `appHome`,
  `checking` from `herdr`; `View`, `div`, `svg` from gpui-kit; `h_flex`, `v_flex`, `InputState`,
  `Input` from gpui-base.
- `notepad-text.svg`, `pin.svg` and `square-text.svg`: Lucide's (ISC, `LICENSE-lucide.txt`), for
  the rows, the pin and the tab bar button.

## Watch out

- **Never write over a note.** Agents write here too: `+ Note` steps past a taken date, Rename
  writes the heading only over what it read and moves with `mv -n`.
- **Each Send is a turn for the agent.** It goes only to the agent picked, and never into a
  dialog.
- **Give agents the full path.** Each one's folder is its own worktree, not the notes' folder.
- **The Trash, not `rm`.** A note may be the only copy of what someone wrote.
- **Poll while shown only.** A hidden panel reads nothing.
- **Let a forced reload wait its turn.** One asked for while the 3 s reload runs (after + Note)
  runs right after it, or the new note shows only at the next tick.
- **Set the text size on the panel's root**, or it takes the app's larger default.

## Done when

- `herdr-app check ~/.config/herdr-app/mods/herdpad` passes.
- `Pads` in the tab bar shows the same notes in every space, pinned first then newest first, titled
  by their headings, and `No notes yet…` without any.
- `+ Note`: `~/.local/share/herdpad/<today>.md` exists with its heading (a second one is
  `<today>-2.md`), and the note is open in the editor.
- Rename `Release checklist`: `release-checklist.md` with that heading, and the editor follows.
- Send, then an agent: that agent has the note as a prompt, marked `[herdpad]`, with its full
  path; no other agent does. A blocked agent can't be picked.
- The pin on two notes: they lead the list, the second on top, with pins; `.pins.json` names
  them.
