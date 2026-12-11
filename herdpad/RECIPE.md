# Herdpad

Notes for a repository, shared by all its worktrees and the agents working in them: Markdown files
in `.herdpad/` in its main checkout, listed in a side panel. The person asked for a Pad button
beside the other panels, notes per space that the agents in it can read, and as many as they like;
then a Send button for the agents, new notes named by the date (`01-01-2026`), to rename later,
and pinning; then one set of notes for a repository's whole group in the sidebar (its main space
and every worktree nested under it), where each worktree had kept its own.

## What you see

- **Header**, 32px, 14px in: `Pad` in medium weight, the repository's name (its main checkout's
  folder) in 11.5px `dim` (its path in the tooltip; `~` for home), the number of notes at the
  right in 11.5px `dim`, then `+ Note` (a 22px button, 7px in, rounded 6, 11.5px `muted`, `hover`
  and `foreground` under the pointer; its tooltip names today's date). The panel's text is 12.5px.
- **The rename field**, in the note's place, 6px in: a 26px box, rounded 6, `input` border on
  `surface` (or `background`), holding the title, focused; then `Rename` and `×`.
- **A row per note**, 26px, 6px in from the panel's sides, 8px padding, rounded 6, `hover` under
  the pointer: Lucide's `notepad-text` at 13px in `dim` (its `pin` in `accent` when pinned), the
  title (its first heading, else the file's name), and its age in 10.5px `dim` (`now`, `4m`, `3h`,
  `2d`). Pinned notes come first, the latest pinned on top, then the rest, newest first. Under the
  pointer the age gives way to `Send`, `@`, `Rename`, the pin (12px, `accent` when pinned) and
  `×`; after `×`, `Delete?` in `ansi1` alone. The row's tooltip is its path, `.herdpad/<file>`;
  Send's names how many agents work there, or `No agent works in <name>`.
- **Under the list**, 11px `dim`: `The agents working in <name> read these in .herdpad/. Send gives
  one to them as a prompt, @ copies its path, the pin keeps it on top.`
- **Otherwise**, 12px `dim`: `No notes in <name> yet. + Note writes one, in .herdpad/ at its top,
  where the agents working there read it.`, `Pad keeps notes for folders on this computer.` (a
  pane on another machine) or `No folder in view.`

## How it behaves

- **The repository** is that of the focused pane's folder, found as Herdshelf and Herdline find
  the folder (the focused pane's `cwd`, else `focused().cwd`, else the active space's folder): one
  `sh` that goes to the folder's `git rev-parse --show-toplevel`, then its `git rev-parse
  --git-common-dir`, and prints `pwd -P`, every step checked (outside git `cd ""` would succeed
  and name the folder itself); asked once per folder. When the pane stands outside git, the
  repository Herdrail maps the active space to (shared `herdrail.space-parents`, `{key: "[machine,
  common dir]"}`), on this computer. Its notes are `<main checkout>/.herdpad/*.md`, the main
  checkout being the common dir without its `/.git` (a bare repository keeps them inside). Outside
  git, the active space's folder; a pane on another machine has none.
- **Reading**, at once and every 3 s while the panel shows (`shown()`, the layout walk Herdshelf
  uses): `sh -c 'cd "$1" && for f in *.md; do [ -f "$f" ] && printf "%s\t%s\n" "$(stat -f %m "$f")"
  "$f"; done'` (`stat -c %Y` on Linux), then each note's first non-empty line with
  `readTextFile`, read again only when its time changed; `# Title` (any heading level) gives the
  title, else the file's name without `.md`. Another repository clears the rename field and a
  pending
  delete. It redraws only when the list changed.
- **+ Note**, no question asked: one `sh` that `mkdir -p`s the folder, writes `.gitignore` (`#
  Herdpad: the notes stay out of git.` and `*`) with `set -C` unless there is one, then picks
  today's date, day first (`11-12-2026`), adding `-2`, `-3`… while that file exists, and writes
  the note (`# <name>` and a blank line), printing its path. Then the list is read again and the
  note opened.
- **Rename**: an `InputState` holding the title; Enter (`submit`) or `Rename` renames, Escape or
  `×` leaves it. The first non-empty line becomes `# <name>` if it is a heading (else the heading
  is added on top), written with `writeTextFile` only over the text it read (else `The note
  changed meanwhile: rename it again`). Then the file moves to the name's slug (lowercase, accents
  dropped, runs of anything but `a-z 0-9 . _ -` turned into `-`, trimmed, 60 at most) with `mv
  -n`, unless a note has that name (`A note called … is here already`, its heading changed all the
  same); `file-editor.moved` `{from, to, on: null, at}` lets an open editor follow.
- **Send**: the agents working there are `agents()` without sub-agents (`terminals()` with a
  `parent`) whose pane's `cwd` is in the same repository (any of its worktrees); outside git,
  those of the active space. Their number, worked out with each reload, is in Send's tooltip. The
  prompt is `[herdpad] Your person sent you a note (it lives in <full path>, where you can read it
  again or add to it):`, a blank line and the note's text; over 6000 characters, `[herdpad] Your
  person sent you a note, too long to paste: read <full path> ("<title>") and take it into
  account.` The full path, since each agent's folder is its own worktree. Each agent gets `hc send
  <address> <prompt>` (which waits for a draft the person left there) unless it is `blocked`:
  never `--force`, which would answer its dialog. A toast says who got it, and who didn't.
- **The pin**: `.herdpad/.pins.json`, the pinned file names as a JSON array, the latest pinned
  first, written with `writeTextFile` only over what was read (read again and tried once more if
  it changed meanwhile). Pinning puts the file first, unpinning takes it out; a rename puts the
  new name in its place, a deletion takes it out; names with no file are skipped.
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
    mod.json  main.js  notepad-text.svg  pin.svg  LICENSE-lucide.txt
```

`mod.json`: `{ "place": "none", "title": "Herdpad" }`. One block, `{ "mod": "herdpad" }`. In
Herdgrid it's `pad` in the `panel-body` stack, after `crews`, behind a better-tabs button `{id:
"pad", label: "Pad", icon: "mods/herdpad/notepad-text.svg", group: "panels", action: {type:
"panel", container: "panel", stack: "panel-body", target: "pad"}}`.

- `main.js`: `spaces`, `panes`, `agents`, `terminals`, `focused`, `exec`, `hc`, `theme`, `layout`,
  `setShared`, `run`, `window`, `readTextFile`, `writeTextFile`, `notify`, `home`, `appHome`,
  `checking` from `herdr`; `View`, `div`, `svg`
  from gpui-kit; `h_flex`, `v_flex`, `InputState`, `Input` from gpui-base.
- `notepad-text.svg` and `pin.svg`: Lucide's (ISC, `LICENSE-lucide.txt`), for the rows, the pin and
  the tab bar button.

## Watch out

- **Never write over a note.** Agents write here too: `+ Note` steps past a taken date, Rename
  writes the heading only over what it read and moves with `mv -n`.
- **Each Send is a turn per agent.** It goes only where the person sends it, and never into a
  dialog.
- **Keep the notes out of git from inside the folder.** A `.gitignore` of `*` hides the folder
  and itself, in any repository or worktree, with nothing written to the repo's `info/exclude`.
- **The Trash, not `rm`.** A note may be the only copy of what someone wrote.
- **Poll while shown only.** A hidden panel reads nothing.
- **Key the notes by repository, not by space or worktree.** The sidebar groups a repository's
  spaces (its main checkout and its worktrees) as one, and that's what the person calls the
  space; a space's own folder can be home.
- **Let a forced reload wait its turn.** One asked for while the 3 s reload runs (after + Note)
  runs right after it, or the new note shows only at the next tick.
- **Set the text size on the panel's root**, or it takes the app's larger default.

## Done when

- `herdr-app check ~/.config/herdr-app/mods/herdpad` passes.
- `Pad` in the tab bar shows the notes of the focused pane's repository, pinned first then newest
  first, titled by their headings, and `No notes in <name> yet…` in one without any. A tab on any
  other worktree of that repository shows the same notes.
- `+ Note`, from any worktree: `<main checkout>/.herdpad/<today>.md` exists with its heading (a
  second one is `<today>-2.md`),
  `.herdpad/.gitignore` with `*`, `git status` shows neither, and the note is open in the editor.
- Rename `Release checklist`: `release-checklist.md` with that heading, and the editor follows.
- Send: each agent working in any worktree of the repository but a blocked one has the note as a
  prompt, marked `[herdpad]`, with its full path.
- The pin on two notes: they lead the list, the second on top, with pins; `.pins.json` names
  them.
- A note an agent writes in `.herdpad/` shows within 3 s. `@` copies its path; `×` then `Delete?`
  moves it to the Trash.
