# Herdshelf

A side panel with the artifacts of the worktree in view, newest first: the plans, notes and
reviews its agents wrote in Markdown, their screenshots and diagrams, PDFs, HTML reports and
tables. It follows the focused terminal's checkout, as a Changes panel does, and a click opens
a file in the tab's file editor (Power Tools' `file-editor`), the way its Files panel does.

![Herdshelf](preview.png)

## What you see

The preview is Herdgrid's demo stage (made-up `acme-web`): the shelf beside the file editor
showing one of the screenshots on it.

The panel fills its block on the layout's own background, in 12.5px text as the Changes panel
beside it, top to bottom:

- **Header**, 32px tall, 14px in from the sides, 6px gaps: `Artifacts` in medium weight, the
  worktree's folder name in 11.5px `dim` (cut with an ellipsis), and at the right the number of
  artifacts in 11.5px `dim`.
- **The list**, scrolling, 6px at its foot. A row is 24px tall, 6px in from the panel's sides,
  8px padding, 7px gaps, rounded 6:
  - the kind's 13px icon (Lucide) in its color: note `file-text` in `ansi4`, image `image` in
    `ansi5`, page `globe` in `ansi6`, table `sheet` in `ansi2`, PDF `file` in `ansi3`;
  - the file's name in `foreground`, cut with an ellipsis (40px at least);
  - its folder, relative to the worktree, in 11px `dim`, filling the rest and cut;
  - its state, 10px wide, in 11px: `U` new and `A` added in `ansi2`, `M` changed in
    `ansi3`, `•` committed on this branch in `dim`;
  - how long ago it changed, in 10.5px `dim`: `now`, `5m`, `3h`, `2d`.
  The row of the file the tab's editor shows is `selected`; others take `hover` under the
  pointer. Hovering a row says its path, its kind, its state and its age, and what the clicks do.
- **Empty**, in 12px `dim` under the header: `Reading the worktree…` before the first read,
  `Not in a git repository. The shelf follows the focused terminal's worktree.`, or `Nothing on
  the shelf yet. The plans, notes, screenshots and reports agents write in this worktree show up
  here, newest first.`

## How it behaves

- **What's on it.** In the focused pane's checkout (the folder git's `rev-parse
  --show-toplevel` gives, on the space's machine): the files of the five kinds (by extension:
  note `md mdx markdown`, image `png jpg jpeg gif webp svg`, page `html htm`, table `csv tsv`,
  PDF `pdf`) that `git status` lists as untracked (`U`), added (`A`) or otherwise changed (`M`),
  deletions left out; the ones `git diff --name-status --diff-filter=AM <base> HEAD` lists,
  `<base>` being the merge base of `HEAD` with origin's default branch (`refs/remotes/origin/HEAD`,
  else `origin/main`, `origin/master`, `main`, `master`), as `•`, none when `HEAD` is that merge
  base; and the ignored files under `.playwright-mcp/` (`git ls-files --others --ignored
  --exclude-standard`), as `U`. Newest first by the file's time, then by path; the newest 300.
- **Following.** Every 1.5 s, without running a program, it looks at the focused pane (its
  folder and machine, as Herdline does) and whether the panel shows (every node above it shown,
  and it the chosen child of every stack; a copy outside the layout tree always counts as shown).
  Shown, it reads the checkout when the focus moved to another one, and again every 20 s while
  Herdr's window is visible. On this computer it also watches the checkout's folder and reads it
  1.5 s after a change. Hidden, it stops watching. A failed read keeps what was shown.
- **Click** a row: opens the file in the tab's editor as a passing tab; a double-click keeps it
  open; with Alt it goes on the editor's other side. The request is the editor's own: shared
  `file-editor.open` `{tab, path, on, at, temporary, aside?}`, then `pane.focus` on the tab's
  editor pane, or `pane.split` to the right of the focused pane with `{mod: "file-editor",
  props: {tab}}`. Without `file-editor` installed, a file on this computer opens with `open`
  (`xdg-open` off macOS), and one on another machine shows a notice instead.
- Agent states don't show here: the shelf is files, whoever wrote them.

## Built from

```text
herdshelf/
  RECIPE.md  preview.png  README.md
  mods/herdshelf/
    mod.json  main.js  shelf.js
    file-text.svg  image.svg  globe.svg  sheet.svg  file.svg  shapes.svg  LICENSE-lucide.txt
```

`mod.json`: `{ "place": "none", "title": "Herdshelf" }`. No props, no keys. `shapes.svg` is for
a layout's button that shows the panel (Herdgrid's Artifacts).

- `shelf.js`: `KINDS` (extensions, icon, color, label) and `gather(cwd, on)`, which runs the git
  commands above with `--no-optional-locks -c core.fsmonitor=false -c core.quotePath=false`
  (paths in `status --porcelain=v1 -z` are the worktree's, and a rename or copy record is
  followed by its old path), then the times: `sh -c 'for f do t=$(date -r "./$f" +%s …)'` on
  the checkout's machine, 400 paths a call, for at most 1200.
- `main.js`: the view (`where()`, `shown()`, the 1.5 s tick, the watch, `open()`, `render()`),
  using `spaces`, `panes`, `focused`, `exec`, `watchFolder`, `theme`, `home`, `appHome`,
  `layout`, `shared`, `setShared`, `run`, `window`, `readTextFile`, `notify` and `checking` from
  `herdr`, `div` and `svg` from gpui-kit, `v_flex` and `h_flex` from gpui-base. It reads shared
  `file-editor.shown` `{[tab]: {path, on}}` to light the open file.
- Icons: Lucide's `file-text`, `image`, `globe`, `sheet`, `file` and `shapes`, one line each,
  `stroke="currentColor"`, so they take the text color.

## Watch out

- **Set the text size on the panel's root.** Left out, the panel takes the app's default, larger
  than the panels beside it (12.5 here, as Changes; Files takes 13).
- **Never run a program from render.** The tick and the watch do the reading; render only draws.
- **Don't wait for a visible window to read the first time.** A window behind another one isn't
  visible, and a shelf that waits shows `Reading the worktree…` until it's brought forward. Only
  the 20 s rereads wait.
- **`date -r` with `./`**: macOS and GNU both read `date -r <file>` as the file's time, but a name
  like `123` would be read as seconds and `-x` as an option.
- **A hidden copy keeps its timers**: check whether the panel shows before reading, and stop
  watching when it doesn't. The watch is of the whole worktree (a build's writes arrive too), so
  reads wait 1.5 s after a change and never overlap.
- **The editor takes the request on its next draw**, and a request older than 10 s is dropped:
  set it just before focusing or splitting the editor.

## Done when

- `herdr-app check ~/.config/herdr-app/mods/herdshelf` passes.
- In a worktree with an untracked `NOTES.md` and an `.svg` committed on its branch, the panel
  lists both, newest first, with `U` and `•`, and leaves out code files.
- A screenshot under an ignored `.playwright-mcp/` is listed with `U`.
- Clicking a row opens it in the tab's editor (split in to the right when there is none), and
  the row is lit; double-click keeps it open; Alt-click puts it on the other side.
- Touching a listed file moves it to the top within a few seconds; focusing a terminal in another
  worktree shows that worktree's shelf.
- Outside a repository it says so.
