# worktrees

Git worktrees in Herdr, in two parts. A New worktree dialog with three ways to name the
worktree: **Random** names the folder, and so the space, after a sea creature (`pollock`,
`stingray`…) as Orca does, and the branch after it with no prefix; **Prefixed** takes a name for the
folder and puts your prefix (`you/`) in front of it for the branch; **Manual** takes the
branch as typed and names the folder after it, like Herdr's own dialog. And a row of status
chips: the worktree the focused pane is in, its branch, commits to push and pull, changed,
staged and conflicted files, and stashes.

![worktrees](preview.png)

## What you see

### The dialog

A dialog, 480 × 260, centered, dimming the window (Herdr draws its frame). Inside: 16px
padding, 10px between rows, 13px text, the theme's `popover` background. Top to bottom:

1. Title row, 8px gap: `New worktree of <repo>` (semibold `foreground`, cut with an
   ellipsis; `New worktree` while it looks), then, right-aligned, the mode switch: a row of
   three segments `Random` `Prefixed` `Manual` in a frame with 2px padding, 2px gaps, 7px
   corners, a 1px `border` line and `background` fill. Each segment is 22px high, 8px side
   padding, 5px corners, 12px text: the chosen one in `foreground` on `selected`, the others
   `muted` with `hover` on hover.
2. The field frame: 32px high, 10px side padding, 6px corners, a 1px border (`accent` while
   the field has focus, else `input`), `background` fill. In Prefixed it starts with the
   prefix in `dim` (`andostronaut/`); the field follows, `foreground`, with the
   placeholder `branch (optional)`, `name` or `branch name`.
3. Folder row, 8px gaps: `Folder` in `muted`, the folder name semibold `foreground` (`…` in
   `dim` until there is one), in Random `↻ another` (12px `accent`, 6px side padding, 5px
   corners, `hover` background on hover), then `~/.herdr/worktrees/<repo>/` in 11.5px `dim`,
   filling the rest and cut with an ellipsis.
4. A hint, 11.5px `dim`, wrapping: `Branch <branch>. One that exists is checked out; a new
   one starts from here.` Before a name is typed in Prefixed or Manual: `The branch is what
   you type.`; in Prefixed with no prefix: `No prefix: sign in to gh, or set git config
   herdr.branchPrefix.`
5. An error, when there is one, in `blocked`.
6. Empty space, then the footer at the bottom right, 11px `dim`:
   `tab mode · ↵ create · esc cancel`. While it works: a braille spinner (`⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏`,
   90 ms a frame), 6px gap, `working…`.

While it looks for the repo, rows 2 to 4 are a single `…` in `muted` and the switch is
hidden. Outside a git repo they are `<folder> is not in a git repository.` in `muted`, with
`~` for the home folder, and the footer says `esc close`.

### The status chips

A row filling its block: 8px side padding, 4px gaps, centered vertically, 12px `muted`
text, no background of its own, clipped. Each chip is 20px high, 7px side padding, 5px gap,
5px corners, 11.5px text, with an 11px icon first. Clickable chips show `hover` on hover and
a pointer. In order, each only when it has something to show:

| Chip | Icon (color) | Text | Tooltip |
|---|---|---|---|
| worktree | `folder` (`accent`) | the checkout's folder name, `foreground`, at most 180px | `Worktree of <repo> · <path> · click to copy` (the first part only in a linked worktree) |
| branch | `git-branch` (`accent`) | the branch, `foreground`, at most 260px (140px when narrow) | `Tracks <upstream> · click to copy`, or `Click to copy` |
| ahead | `arrow-up` | the count, `ansi6` | `<n> to push · open Changes` |
| behind | `arrow-down` | the count, `ansi4` | `<n> to pull · open Changes` |
| changed | `pencil` | the count, `ansi11` (else `ansi3`) | `<n> uncommitted (<u> untracked) · open Changes` |
| staged | `plus` | the count, `ansi2` | `<n> staged` |
| conflicts | `triangle-alert` | the count, `ansi1` | `<n> with conflicts · open Changes` |
| stashes | `archive` | the count, `dim` | `<n> stash` / `<n> stashes` |

Under 420px wide, staged and stashes are hidden and the branch is cut at 140px. Outside git,
only the worktree chip shows, with the focused folder's name (`~` for home).

## How it behaves

### The dialog

**Opening.** The palette entry `New Worktree…` (group Git) and the key in `keys.json`
(`cmd-shift-n`) run `mod.open {name: "worktrees"}`; running it again closes the dialog. Esc
closes it. The field has focus.

**Modes.** Clicking a segment, or Tab (Shift-Tab backwards) from anywhere in the dialog,
switches mode, keeps the text and focuses the field. The mode is saved in shared state
`worktrees` as `{mode}` and is the one the next dialog opens in; the first time it's Random.

**Which repo.** Opened with props `{space, folder}`, it uses that space; otherwise the
active space. It tries these folders in order and takes the first inside a git repo: the
`folder` prop, the focused pane's folder, the folder of the space's first terminal that has
one, the space's own folder. The repo's name is its main checkout's folder name (from
`--git-common-dir`; a `.bare` folder gives its parent's name). Everything runs on the
space's machine; on another machine the home folder comes from `sh -c 'printf %s "$HOME"'`.

**The prefix.** `git config --get herdr.branchPrefix`, run in the repo, when it is set (an
empty value: no prefix); else `gh config get -h github.com user`; else none. It gets a
trailing `/`.

**Naming.** The text is trimmed, each run of spaces becomes `-` and trailing `/` are
dropped. If it starts with the prefix, the prefix isn't added twice. Then:

- Random: folder = the creature; branch = the text, or the creature when empty. No prefix.
- Prefixed: folder = `slug(text)`; branch = prefix + text. Empty: `Type a name.`
- Manual: folder = `slug(text)`; branch = text. Empty: `Type a branch name.`

`slug` is Herdr's: NFC, every run of characters other than letters, marks, digits, `.`, `_`
and `-` becomes `-`, dashes trimmed from the ends; if nothing is left,
`branch-<FNV-1a of the text, 8 hex digits>`.

**The creature.** Drawn at random from 65 names (anchovy, angelfish, barracuda, blenny,
bluegill, bonito, carp, catfish, cod, cuttlefish, damselfish, dory, eel, flounder, goby,
grouper, guppy, haddock, hake, halibut, herring, jellyfish, killifish, krill, lamprey,
limpet, lionfish, lobster, mackerel, manta, marlin, minnow, mullet, nautilus, nerite,
octopus, oyster, perch, pike, plaice, pollock, pufferfish, remora, salmon, sardine, scallop,
seahorse, shrimp, skate, snapper, sole, squid, starfish, stingray, sturgeon, sunfish,
tarpon, tetra, trout, tuna, turbot, urchin, wahoo, whelk, wrasse), leaving out the last
folder name of every worktree the repo has (`git worktree list --porcelain`) and any name
whose folder exists. With all 65 taken it is `anchovy-2`, then `-3` and on. `↻ another`
draws again, never the name shown.

**Enter.** Nothing while it works or outside a repo. Then:

1. A missing name gives its message (above).
2. `git check-ref-format --branch <branch>` must pass, else `"<branch>" is not a valid
   branch name.`
3. The folder `<worktrees.directory>/<repo>/<folder>` must not exist, else `<folder>
   exists already.` (Random adds `: ↻ picks another`).
4. A local branch of that name (`git show-ref --verify --quiet refs/heads/<branch>`) is
   checked out: `git worktree add <folder> <branch>`. Otherwise a new one starts from HEAD:
   `git worktree add -b <branch> <folder> HEAD`. It runs in the current checkout, with
   10 minutes for the repo's hooks.
5. A failure shows git's message and leaves the dialog open. Success runs
   `space.new {folder, machine}` with no name, so the space is called after its folder,
   and closes the dialog.

### The status chips

**Which checkout.** The focused pane's folder and its space's machine; a focused terminal
with no pane (a peek) uses its own folder and the machine in its address; with no pane
folder, the shown space's folder.

**Reading git.** On the focused folder, with `--no-optional-locks -c core.fsmonitor=false`:
`rev-parse --show-toplevel`, `--path-format=absolute --git-common-dir` and
`--absolute-git-dir`; then `status --porcelain=v1 -z -b --untracked-files=normal` and
`rev-list --walk-reflogs --count refs/stash`. From the status: the branch (`detached` for a
detached HEAD), the upstream, ahead and behind from the `## ` line; each other record counts
as changed; `??` as untracked; `U` in either column, `AA` or `DD` as a conflict; anything else
with a first column other than a space as staged. The worktree is the top level's folder
name; it is linked when the common dir's checkout isn't the top level, and the repo is
named as in the dialog. Outside git there is no git state.

**When it reads.** When the focused folder or machine changes (checked as it draws),
every 8 s, and on this machine when anything changes under the top level or, for a linked
worktree, under its git dir: each watch waits 600 ms after a change, then reads again. One
read runs at a time; a change during it queues one more.

**Clicks.** The worktree chip copies the top level's path and the branch chip the branch,
each with a 1.5 s `Copied path` / `Copied branch` notification. Ahead, behind, changed and
conflicts show the Changes panel: the layout block running `git-panel`, else `changes`,
selected in every stack on its way and every node above it shown (`layout.select`,
`layout.show`); with neither, a notification `No Changes panel in this layout`. A press on a
chip doesn't reach what's under the row (it stops the mouse down).

## Built from

`mods/worktrees/mod.json`:

```json
{
  "place": "none",
  "title": "Worktrees",
  "overlay": { "kind": "dialog", "width": 480, "height": 260 },
  "palette": [
    {
      "title": "New Worktree…",
      "command": "mod.open",
      "args": { "name": "worktrees" },
      "group": "Git",
      "words": "worktree branch orca random prefix space checkout"
    }
  ]
}
```

`keys.json` beside the recipe: `{ "global": { "cmd-shift-n": "mod.open:worktrees" } }`.

The status block, in a 28px status row:

```json
{ "id": "worktree-status", "type": "block", "size": { "weight": 1 }, "content": { "mod": "worktrees", "props": { "part": "status" } } }
```

Files in `mods/worktrees/`:

- `main.js`: the View. It hands `init` and `render` to a part: `status.js` when
  `props().part` is `"status"`, else `dialog.js`.
- `dialog.js`: the dialog. Imports `gpui-kit` (`div`), `gpui-base` (`v_flex`, `h_flex`,
  `InputState`, `Input`), and from `herdr`: `run`, `props`, `closeOverlay`, `theme`,
  `spaces`, `panes`, `exec`, `home`, `checking`, `shared`, `setShared`.
- `status.js`: the chips. Imports `gpui-kit` (`div`, `svg`), `gpui-base` (`h_flex`), and from
  `herdr`: `spaces`, `panes`, `focused`, `exec`, `watchFolder`, `theme`, `home`, `layout`,
  `run`, `notify`, `checking`.
- `git.js`: shared helpers (`READ`, `place`, `root`, `tilde`, `slug`, `git`, `repoName`,
  `repoOf`, `prefixOf`); imports `panes`, `exec`, `appHome`, `readTextFile` from `herdr`.
- `folder.svg`, `git-branch.svg`, `arrow-up.svg`, `arrow-down.svg`, `pencil.svg`,
  `plus.svg`, `triangle-alert.svg`, `archive.svg`: Lucide icons (24px viewBox, stroke
  `currentColor`), drawn with `svg("mods/worktrees/<name>.svg")`.
- `LICENSE-herdr.txt`: Herdr's Apache 2.0 license (`place`, `root`, `tilde`, `slug`, `git`,
  `repoOf` and the way the checkout is made come from the `worktree` mod Herdr ships).
- `LICENSE-lucide.txt`: Lucide's ISC license, with Feather's MIT notice.

The dialog keeps a `cx.focus_handle()` on its root (`track_focus`) and handles `escape` and
`tab` in `on_key_down`. The field is an `InputState` made per mode (for its placeholder;
the old one is released and the text and cursor carried over), listening to `change`,
`submit`, `focus` and `blur`. The repo lookup runs in `cx.spawn`; `cx.timer.after(100, …)`
focuses the field once it is drawn. The chips' reads run in `cx.spawn`, their timer is
`cx.timer.every(8000, …)`, and their width comes from `on_size_change`.

Herdr commands, through `run`: `space.new {folder, machine}` (`machine` is `""` for this
computer), `layout.select {stack, child}`, `layout.show {id}`.

Programs, through `exec` on the space's machine: `git` (the dialog: `rev-parse
--show-toplevel`, `rev-parse --path-format=absolute --git-common-dir`, `worktree list
--porcelain`, `config --get herdr.branchPrefix`, `check-ref-format --branch`, `show-ref
--verify --quiet`, `worktree add`; the chips: the read-only commands above),
`gh config get -h github.com user`, `test -e <folder>`, and on another machine
`sh -c 'printf %s "$HOME"'`. It reads `<app home>/settings.json` and watches the focused
checkout with `watchFolder`. It has no network access of its own, but `git worktree add`
runs the repo's hooks.

## Watch out

- **`mod.open` takes only a name.** A key can't pass props, so the prefix comes from git
  config or gh, and the mode from shared state.
- **`InputState` has no placeholder setter.** Switching modes makes a new one; release the
  old one and carry the text and cursor over.
- **Return early under `checking()`.** `herdr-app check` runs `init` (as the dialog); start
  no programs then.
- **The field isn't drawn until the repo is found.** Focus it again after
  (`timer.after`).
- **Handle Esc in the view too**, as Herdr's own dialog does; the field has focus.
- **The folder must be called `worktrees`.** The icons are read from `mods/worktrees/`.
- **Watching a checkout sees everything.** On macOS the watch is recursive and includes
  ignored folders, so an install in `node_modules` is a stream of changes: wait after each
  one and keep one read running at a time.
- **A linked worktree's index lives in the main repo** (`.git/worktrees/<name>`), so watch
  its git dir as well, or a commit there won't show until the timer.
- **Cancel the old watches** when the focused checkout changes.
- **Herdr's own entries stay.** The `+` menu's and the space menu's New worktree… open the
  shipped `worktree` mod. This mod doesn't replace them; it has its own key and palette
  entry.
- **The branch starts from the current checkout's HEAD**, like Herdr's dialog. Only local
  branches count as existing. ↑ and ↓ count against what git last fetched.
- **A hook can take minutes.** `git worktree add` runs post-checkout hooks; the 10-minute
  timeout is for them.
- **Names are per repo.** Two repos can each have a `pollock`.
- **Another machine** needs `git` there; without `gh` there, no prefix. Its chips refresh
  only on the 8 s timer.

## Done when

- `herdr-app check mods/worktrees` passes.
- In a repo, the dialog says `New worktree of <repo>` with the three segments, the mode
  used last chosen.
- Random: no prefix shown; the folder is a creature no worktree of the repo uses,
  `↻ another` changes it; empty, the hint says `Branch <creature>.`; typing `fix login`
  makes it `Branch fix-login.` with the creature still the folder.
- Prefixed: typing `fix login` shows the folder `fix-login` and `Branch <prefix>fix-login.`;
  empty, Enter says `Type a name.`
- Manual: no prefix shown; typing `feat/x y` shows the folder `feat-x-y` and
  `Branch feat/x-y.`
- Tab moves Random → Prefixed → Manual → Random, keeping the text; the next dialog opens in
  the mode used last.
- `git config herdr.branchPrefix team/` makes the prefix `team/`; an empty value removes it.
- Enter makes `~/.herdr/worktrees/<repo>/<folder>` on the branch, opens a space called
  `<folder>` on it, and closes the dialog. With a local branch of that name, it checks that
  branch out instead.
- `a..b` in Manual shows `"a..b" is not a valid branch name.` and makes nothing.
- From a folder outside git, in a space whose folder is outside git, it says
  `<folder> is not in a git repository.` and `esc close`.
- In a status row, focused in a linked worktree `pollock` on `you/checkout-flow` that is 3
  ahead and 1 behind, with 3 modified files, 2 staged new ones, 1 untracked and 1 stash, the
  chips read `pollock`, `you/checkout-flow`, `↑ 3`, `↓ 1`, `✎ 6`, `+ 2`, `▣ 1`, and the
  worktree's tooltip says `Worktree of <repo>`.
- Editing a file there changes `✎` within a second; committing there updates it too.
- Focusing a pane in another repo switches the chips to it; in a folder outside git only
  the folder chip shows.
- Clicking the branch copies it; clicking `✎` shows the Changes panel.

## Files

- `mods/worktrees/mod.json`
- `mods/worktrees/main.js`
- `mods/worktrees/dialog.js`
- `mods/worktrees/status.js`
- `mods/worktrees/git.js`
- `mods/worktrees/folder.svg`, `git-branch.svg`, `arrow-up.svg`, `arrow-down.svg`,
  `pencil.svg`, `plus.svg`, `triangle-alert.svg`, `archive.svg`
- `mods/worktrees/LICENSE-herdr.txt`
- `mods/worktrees/LICENSE-lucide.txt`
- `keys.json`
- `preview.png`
