# Herdpad

Notes for a space, shared with its agents: Markdown files in `.herdpad/` in the space's folder,
listed in a side panel. The person asked for a Pad button beside the other panels, notes per
space that the agents in it can read, and as many as they like.

## What you see

- **Header**, 32px, 14px in: `Pad` in medium weight, the shown space's name in 11.5px `dim`, the
  number of notes at the right in 11.5px `dim`, then `+ Note` (a 22px button, 7px in, rounded 6,
  11.5px `muted`, `hover` and `foreground` under the pointer). The panel's text is 12.5px.
- **The name field** after `+ Note`, 8px in: a 28px box, rounded 6, `input` border on `surface`
  (or `background`), placeholder `Name the note`, focused; then `Create` and `×`.
- **A row per note**, newest first, 26px, 6px in from the panel's sides, 8px padding, rounded 6,
  `hover` under the pointer: Lucide's `notepad-text` at 13px in `dim`, the title (its first
  heading, else the file's name), and its age in 10.5px `dim` (`now`, `4m`, `3h`, `2d`). Under the
  pointer the age gives way to `@` and `×`; after `×`, `Delete?` in `ansi1`. The row's tooltip is
  its path, `.herdpad/<file>`.
- **Under the list**, 11px `dim`: `This space's agents read these in .herdpad/. @ copies a note's
  path for a prompt.`
- **Otherwise**, 12px `dim`: `No notes in this space yet. + Note writes one, in .herdpad/ in its
  folder, where its agents read it.`, `Pad keeps notes for spaces on this computer.` (a space with
  a `machine`), `This space has no folder for notes.` or `No space is shown.`

## How it behaves

- **The space** is `spaces()`'s active one; its notes are `<folder>/.herdpad/*.md`.
- **Reading**, at once and every 3 s while the panel shows (`shown()`, the layout walk Herdshelf
  uses): `sh -c 'cd "$1" && for f in *.md; do [ -f "$f" ] && printf "%s\t%s\n" "$(stat -f %m "$f")"
  "$f"; done'` (`stat -c %Y` on Linux), then each note's first non-empty line with
  `readTextFile`, read again only when its time changed; `# Title` (any heading level) gives the
  title, else the file's name without `.md`. A new space clears the name field and a pending
  delete. It redraws only when the list changed.
- **+ Note**: an `InputState`, focused 60 ms after it shows; Enter (`submit`) or `Create` makes the
  note, Escape or `×` closes it. The name is slugged into the file name (lowercase, accents
  dropped, runs of anything but `a-z 0-9 . _ -` turned into `-`, trimmed, 60 at most), and one
  `sh` with `set -C`: `mkdir -p` the folder, write `.gitignore` (`# Herdpad: the notes stay out
  of git.` and `*`) unless there is one, and the note (`# <name as typed>` and a blank line)
  unless it exists. Then the list is read again and the note opened.
- **Opening** is Herdshelf's: the request `{tab, path, on: null, at, temporary: false}` in shared
  `file-editor.open`, then the tab's editor focused, or one split in to the right of the focused
  pane (`pane.split`, `mod: "file-editor"`). Without `mods/file-editor/mod.json`, `open` (macOS) or
  `xdg-open`.
- **@** writes `@.herdpad/<file>` to the clipboard (`cx.write_to_clipboard`) and says so in a
  2 s toast. **×** asks once (`Delete?`), then `trash <file>` (macOS) or `gio trash <file>`; a
  failure says so in a toast. Leaving the row drops the question.

## Built from

```text
herdpad/
  RECIPE.md  README.md  preview.png
  mods/herdpad/
    mod.json  main.js  notepad-text.svg  LICENSE-lucide.txt
```

`mod.json`: `{ "place": "none", "title": "Herdpad" }`. One block, `{ "mod": "herdpad" }`. In
Herdgrid it's `pad` in the `panel-body` stack, after `crews`, behind a better-tabs button `{id:
"pad", label: "Pad", icon: "mods/herdpad/notepad-text.svg", group: "panels", action: {type:
"panel", container: "panel", stack: "panel-body", target: "pad"}}`.

- `main.js`: `spaces`, `panes`, `focused`, `exec`, `theme`, `layout`, `setShared`, `run`,
  `window`, `readTextFile`, `notify`, `appHome`, `checking` from `herdr`; `View`, `div`, `svg`
  from gpui-kit; `h_flex`, `v_flex`, `InputState`, `Input` from gpui-base.
- `notepad-text.svg`: Lucide's (ISC, `LICENSE-lucide.txt`), for the row and the tab bar button.

## Watch out

- **Never write over a note.** Agents write here too; `set -C` and the existence checks make
  `+ Note` open an existing note rather than replace it.
- **Keep the notes out of git from inside the folder.** A `.gitignore` of `*` hides the folder
  and itself, in any repository or worktree, with nothing written to the repo's `info/exclude`.
- **The Trash, not `rm`.** A note may be the only copy of what someone wrote.
- **Poll while shown only.** A hidden panel reads nothing.
- **Set the text size on the panel's root**, or it takes the app's larger default.

## Done when

- `herdr-app check ~/.config/herdr-app/mods/herdpad` passes.
- `Pad` in the tab bar shows the space's notes, newest first, titled by their headings, and
  `No notes in this space yet…` in a space without any.
- `+ Note`, a name, Enter: `.herdpad/<slug>.md` exists with its heading, `.herdpad/.gitignore`
  with `*`, `git status` shows neither, and the note is open in the editor.
- A note an agent writes in `.herdpad/` shows within 3 s. `@` copies its path; `×` then `Delete?`
  moves it to the Trash.
