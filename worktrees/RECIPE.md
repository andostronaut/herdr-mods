# worktrees

Git worktrees in Herdr, in two parts. A New worktree dialog with four ways to make one:
**Random** names the folder, and so the space, after a sea creature (`pollock`,
`stingray`…) as Orca does, and the branch after it, with no prefix; **Prefixed** takes a
name for the folder and puts your prefix (`you/`) in front of it for the branch; **Manual**
takes the branch as typed and names the folder after it, like Herdr's own dialog; **Branch**
lists the repo's local and remote branches to check one out, or to go to the worktree one is
already in. And a row of status chips: the worktree the focused pane is in, its branch,
commits to push and pull, changed, staged and conflicted files, and stashes.

![worktrees](preview.png)

## What you see

The preview uses a made-up repo, `acme-web`: the chips on top, then the dialog in each of
its four modes.

### The dialog

A dialog overlay, 540 × 360, inside the frame Herdr draws for dialogs. The mod fills it:
16px padding, 10px between rows, 13px text, on the theme's `popover`. Top to bottom:

1. **Title row**, 8px gaps. `New worktree of <repo>` in semibold `foreground`, cut with an
   ellipsis (`New worktree` until a repo is found). Pushed right, once there is a repo, the
   mode switch: four segments, `Random` `Prefixed` `Manual` `Branch`, in a frame with 2px
   padding, 2px gaps, 7px corners, a 1px `border` line and a `background` fill. Each
   segment is 22px high, with 8px side padding, 5px corners and 12px text: the chosen one
   `foreground` on `selected`, the others `muted`.
2. **The field**, in a frame 32px high with 10px side padding, 6px corners, a 1px border
   (`accent` while the field has the keyboard, else `input`) and a `background` fill. In
   Prefixed the prefix comes first, in `dim`, right against the text (`andostronaut/`). The
   field takes the rest, 30px high, in `foreground`, with the placeholder
   `branch (optional)` in Random, `name` in Prefixed, `branch name` in Manual and
   `filter branches` in Branch. In Branch, 8px after the field: `↻ fetch`, 12px `accent`,
   6px side padding, 5px corners; while it fetches, a braille spinner, 5px, then
   `fetching…`, both `dim`.
3. **The folder row**, in Random, Prefixed and Manual, 8px gaps: `Folder` in `muted`; the
   folder name in semibold `foreground` (`…` in `dim` until there is one); in Random only,
   `↻ another` (12px `accent`, 6px side padding, 5px corners); then where it goes,
   `<worktrees directory>/<repo>/` with `~` for home (`~/.herdr/worktrees/acme-web/`),
   11.5px `dim`, taking the rest of the row and cut with an ellipsis.

   **The branch list**, in Branch instead, filling the height down to the hint, with a
   scrollbar:
   - A header before each group, 20px high, 8px side padding, 10.5px semibold `dim`:
     `LOCAL · <n>` and `REMOTE · <n>`, where n counts the whole group, not the rows shown.
     A group with no rows shown has no header.
   - Rows, 24px high, 8px side padding, 8px gaps, 5px corners: a 12px icon (`git-branch` in
     `accent` for a local branch, `cloud` in `dim` for a remote one); the name in
     `foreground`, a remote one with its remote (`origin/feat/dark-mode`), cut with an
     ellipsis; on a local branch checked out in a worktree, the main checkout included,
     `in <that worktree's folder name>`, 11px `dim`, at most 140px; last, the age of its
     last commit, 11px `dim`, right-aligned in 30px: `32m`, `2h`, `1d`, `3mo`, `1y`. The
     chosen row has `selected`.
   - No rows: `No branch matches.` when something is typed, else `No branches yet.`, in
     `dim`, with 8px side and 6px top and bottom padding.
4. **The hint**, 11.5px `dim`, wrapping.
   - Random, Prefixed and Manual, with a branch to make:
     `Branch <branch>. One that exists is checked out; a new one starts from here.`
     With nothing typed in Prefixed or Manual: `The branch is what you type.`; in Prefixed
     with no prefix, instead:
     `No prefix: sign in to gh, or set git config herdr.branchPrefix.`
   - Branch: `Folder <folder> · checks out <branch>.` for a local branch;
     `Folder <folder> · new branch tracking <remote>/<branch>.` for a remote one;
     `<branch> is checked out in <path>: ↵ opens it.` for one checked out in a worktree
     (`~` for home); with no row, why: `No branch matches.`, or
     `No branches: ↻ fetch gets the remote ones.` when the repo has none at all.
5. **An error**, when there is one, in `blocked`.
6. **The footer**, at the bottom right, 11px `dim`, 6px gaps, with empty space above it in
   every mode but Branch, where the list takes that space:
   `tab mode · ↵ create · esc cancel`; in Branch,
   `tab mode · ↑↓ choose · ↵ create · esc cancel`, with `↵ open` when the chosen branch is
   in a worktree. While it works: a braille spinner and `working…`. With no repo:
   `esc close`.

While it looks for the repo, rows 2 to 4 are one `…` in `muted`. Outside git they are
`<folder> is not in a git repository.` in `muted`, `~` for home. If the lookup itself fails
(no `git`, say), its error shows in `blocked` instead.

### The status chips

A row filling its block: 8px side padding, 4px gaps, centered vertically, 12px `muted`
text, clipped, and no background of its own, so the row's shows through. Each chip is 20px
high, with 7px side padding, 5px gaps, 5px corners, 11.5px text and an 11px icon first, the
icon in the chip's color unless the table gives it one. Left to right, each only when it
has something to show:

| Chip | Icon | Color | Text | Tooltip |
|---|---|---|---|---|
| worktree | `folder`, `accent` | `foreground` | the checkout's folder name, at most 180px | `Worktree of <repo> · <path> · click to copy`, the first part only in a linked worktree, `~` for home |
| branch | `git-branch`, `accent` | `foreground` | the branch, at most 260px (140px when narrow) | `Tracks <upstream> · click to copy`, or `Click to copy` |
| ahead | `arrow-up` | `ansi6` | the number of commits to push | `<n> to push · open Changes` |
| behind | `arrow-down` | `ansi4` | the number of commits to pull | `<n> to pull · open Changes` |
| changed | `pencil` | `ansi11` (else `ansi3`) | the number of changed files, untracked included | `<n> uncommitted (<u> untracked) · open Changes` |
| staged | `plus` | `ansi2` | the number of staged files | `<n> staged` |
| conflicts | `triangle-alert` | `ansi1` | the number of conflicted files | `<n> with conflicts · open Changes` |
| stashes | `archive` | `dim` | the number of stashes | `<n> stash` or `<n> stashes` |

Under 420px wide, staged and stashes are hidden and the branch is cut at 140px. Until git
answers, and outside git, the worktree chip shows the focused folder's name (`~` for home)
and the branch chip whatever branch Herdr itself reports for the pane or space, if any.

## How it behaves

Neither part shows agents: the dialog and the chips look the same whether agents are
working, blocked, done or idle.

### The dialog

**Opening.** The palette entry `New Worktree…` (group Git) and the key in `keys.json`,
`cmd-shift-n`, run `mod.open {name: "worktrees"}`; running it again closes the dialog, and
so does Esc. The field has the keyboard. A menu can open the dialog with
`openOverlay({mod: "worktrees", kind: "dialog", width: 540, height: 360, props: {space, folder}})`.

**Modes.** Clicking a segment, or Tab anywhere in the dialog, changes the mode (Tab goes
Random → Prefixed → Manual → Branch → Random, Shift-Tab the other way), keeps the text and
gives the field the keyboard. Not while it works. The mode is saved in shared state
`worktrees` as `{mode}`, and the next dialog opens in it; the first time, Random.

**Which repo.** Opened with props `{space, folder}`, the dialog works for that space, else
for the shown one. It tries these folders in order and takes the first inside a git repo:
the `folder` prop, the focused pane's folder, the folder of the space's first terminal that
has one, the space's own folder. The repo is named after its main checkout's folder (from
`--git-common-dir`); a bare repo kept in `<project>/.bare` takes the project's name.
Everything runs on the space's machine; on another machine, the home folder comes from
`sh -c 'printf %s "$HOME"'`.

**The prefix.** `git config --get herdr.branchPrefix`, run in the repo, when it is set (an
empty value: no prefix); else `gh config get -h github.com user`, which reads gh's config
without the network; else none. It ends in a single `/`.

**Naming.** The text is trimmed, each run of spaces becomes `-`, and trailing `/` are
dropped. Then:

- Random: folder = the creature; branch = the text, or the creature when there is none. No
  prefix.
- Prefixed: the text, less the prefix if it already starts with it, makes the folder
  (`slug`) and goes behind the prefix for the branch. Empty: `Type a name.`
- Manual: folder = `slug(text)`; branch = the text. Empty: `Type a branch name.`
- Branch: the chosen branch; folder = `slug` of its name without the remote and without
  your prefix, so `origin/andostronaut/fix-login` makes `fix-login`.

`slug` is Herdr's: NFC; every run of characters other than letters, marks, digits, `.`,
`_` and `-` becomes `-`; dashes are trimmed from both ends; if nothing is left,
`branch-<FNV-1a of the text, 8 hex digits>`.

**The creature.** Drawn at random from 65 names: anchovy, angelfish, barracuda, blenny,
bluegill, bonito, carp, catfish, cod, cuttlefish, damselfish, dory, eel, flounder, goby,
grouper, guppy, haddock, hake, halibut, herring, jellyfish, killifish, krill, lamprey,
limpet, lionfish, lobster, mackerel, manta, marlin, minnow, mullet, nautilus, nerite,
octopus, oyster, perch, pike, plaice, pollock, pufferfish, remora, salmon, sardine, scallop,
seahorse, shrimp, skate, snapper, sole, squid, starfish, stingray, sturgeon, sunfish,
tarpon, tetra, trout, tuna, turbot, urchin, wahoo, whelk, wrasse. It leaves out the last
folder name of every worktree the repo has (`git worktree list --porcelain`) and any name
whose folder exists already. With all 65 taken it is `anchovy-2`, then `anchovy-3` and on.
`↻ another` draws again, never the name shown.

**The branches.** Read when the repo is found, and again after a fetch. Local: every
`refs/heads/` branch, with the worktree it is checked out in. Remote: every
`refs/remotes/<remote>/<name>` except `<remote>/HEAD` and those with a local branch of the
same name. Each group is newest first; local comes first. Typing filters them: every word
typed must appear in the name (a remote one's with its remote), case aside. At most 200
rows are drawn.

**Choosing.** The first row is chosen at first and again whenever the text changes. Up and
Down move through the rows, wrapping around, and scroll the chosen one into view. Clicking
a row chooses it and gives the field the keyboard back.

**Fetching.** `↻ fetch` runs `env GIT_TERMINAL_PROMPT=0 git fetch --all --prune --quiet` in
the repo, for 2 minutes at most. If it fails, the last line git printed is the error.
Either way it then reads the branches again and chooses the first row. It is the only
thing that reaches the network, and only when clicked.

**Enter.** Does nothing while it works or fetches, or with no repo. Otherwise:

1. A missing name shows its message (above). In Branch: `No branch matches.`, or
   `No branches: ↻ fetch gets the remote ones.` when the repo has none.
2. Branch, on a local branch checked out in a worktree: it shows the space on the same
   machine whose folder, or whose first terminal's folder, is that worktree or inside it
   (`space.select {id}`), or with none opens one there (`space.new {folder, machine}`). The
   dialog closes; nothing is made.
3. `git check-ref-format --branch <branch>` must pass, else
   `"<branch>" is not a valid branch name.`
4. `<worktrees directory>/<repo>/<folder>` must not exist, else
   `<that path> exists already.`, with `~` for home (Random adds `: ↻ picks another`
   before the period).
5. A remote branch: `git worktree add --track -b <name> <path> <remote>/<name>`. Otherwise,
   when a local branch of that name exists
   (`git show-ref --verify --quiet refs/heads/<branch>`),
   `git worktree add <path> <branch>`; else a new one from HEAD,
   `git worktree add -b <branch> <path> HEAD`. It runs in the current checkout, with 10
   minutes for the repo's hooks.
6. A failure shows git's message and leaves the dialog open. Success runs
   `space.new {folder, machine}` with no name, so the space is called after its folder,
   and closes the dialog.

**Hovers and motion.** The segments, `↻ another`, `↻ fetch` and the rows show a pointer
cursor and take `hover` under it, except the chosen segment and row, which keep `selected`,
and `↻ fetch` while it fetches. The only motion: the braille spinner beside `fetching…` and
`working…` (`⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏`, 90 ms a frame), and the list scrolling to keep the chosen row in
view.

### The status chips

**Which checkout.** The focused pane's folder, on the shown space's machine. A focused
terminal that isn't in a pane (a layout terminal block, a window) uses its own folder and
the machine in its address (`vps/t7` runs on `vps`). With no folder, the shown space's.

**Reading git.** In that folder, with `--no-optional-locks -c core.fsmonitor=false`:
`rev-parse --show-toplevel`, `rev-parse --path-format=absolute --git-common-dir` and
`rev-parse --absolute-git-dir`, then `status --porcelain=v1 -z -b --untracked-files=normal`
and `rev-list --walk-reflogs --count refs/stash`. From the status's `## ` record: the
branch (`detached` for a detached HEAD), the upstream, ahead and behind. Every other record
of 4 characters or more counts as changed, and also as untracked when it starts `??`, as a
conflict when its two status letters hold a `U` or are `AA` or `DD`, and otherwise as
staged when its first letter isn't a space. The worktree is the top level's folder name;
it is linked when the common dir's checkout isn't the top level, and its repo is named as
in the dialog. Outside git there is no git state.

**When it reads.** When the focused folder or machine changes (looked at each time it
draws), every 8 s, and, on this machine, when anything changes under the top level, or
under the git dir when that lies outside it, as a linked worktree's does: 600 ms after a
change, it reads again. One read runs at a time; a change during it queues one more.

**Clicks and hovers.** Every chip shows its tooltip on hover. The worktree chip copies the
top level's path, and the branch chip the branch, each with a 1.5 s notification
`Copied path` or `Copied branch` with the text under it. Ahead, behind, changed and
conflicts show the Changes panel: the layout block running `git-panel`, else `changes`,
chosen in every stack on its way, with every node above it shown (`layout.select`,
`layout.show`); with neither in the layout, an info notification
`No Changes panel in this layout` for 2.5 s. These clickable chips show a pointer cursor
and take `hover`, and a press on one doesn't reach what's under the row. Staged and
stashes do nothing on click. Nothing moves.

## Built from

A mod, no layout. The folder, as herdr.dev/mods lists it:

```text
worktrees/
  RECIPE.md      this brief
  preview.png    the screenshot
  README.md      for people; not needed to build
  keys.json      the key it expects
  mods/worktrees/
    mod.json  main.js  dialog.js  status.js  git.js
    folder.svg  git-branch.svg  cloud.svg  arrow-up.svg  arrow-down.svg
    pencil.svg  plus.svg  triangle-alert.svg  archive.svg
    LICENSE-herdr.txt  LICENSE-lucide.txt
```

`mods/worktrees/mod.json`:

```json
{
  "place": "none",
  "title": "Worktrees",
  "overlay": { "kind": "dialog", "width": 540, "height": 360 },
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

`keys.json`: `{ "global": { "cmd-shift-n": "mod.open:worktrees" } }`.

**Props.** One mod, two parts, chosen by `props().part`:

- No `part`: the dialog, opened as an overlay by `mod.open` (no props) or by a menu's
  `openOverlay` (props `{space, folder}`). Herdr adds `overlay`, the id it closes with:
  `closeOverlay(props().overlay)`.
- `{"part": "status"}`: the chips, as a block in a status row (28px in the author's
  layout):

  ```json
  { "id": "worktree-status", "type": "block", "size": { "weight": 1 }, "content": { "mod": "worktrees", "props": { "part": "status" } } }
  ```

**Shipped mods.** None runs inside it. Herdr draws the dialog's frame, `notify` goes to the
layout's notification mod (`toast` unless the layout names another), and the Changes chips
show a block running herdr-powertools' `git-panel` or Herdr's `changes`. `git.js`'s
`place`, `root`, `tilde`, `slug`, `git` and `repoOf`, and the way `dialog.js` makes a
checkout and opens a space on it, come from Herdr's shipped `worktree` mod (Apache 2.0,
`LICENSE-herdr.txt`); the chips, `where`, `parseStatus` and `reveal` from cybertron288's
session-bar (MIT).

**Modules.**

- `main.js`: the View. `init` picks the part, `status.js` when `props().part` is
  `"status"`, else `dialog.js`, and hands `init(view, cx)` and `render(view, cx)` to it.
- `dialog.js`: the dialog. From `gpui-kit`: `div`, `svg`. From `gpui-base`: `v_flex`,
  `h_flex`, `InputState`, `Input`, `ScrollHandle`. From `herdr`: `run`, `props`,
  `closeOverlay`, `theme`, `spaces`, `panes`, `exec`, `home`, `checking`, `shared`,
  `setShared`.
- `status.js`: the chips. From `gpui-kit`: `div`, `svg`. From `gpui-base`: `h_flex`. From
  `herdr`: `spaces`, `panes`, `focused`, `exec`, `watchFolder`, `theme`, `home`, `layout`,
  `run`, `notify`, `checking`.
- `git.js`: what both share: `READ` (the read-only flags), `place`, `root`, `tilde`,
  `slug`, `git`, `repoName`, `repoOf`, `prefixOf`. From `herdr`: `panes`, `exec`,
  `appHome`, `readTextFile`.

The dialog's root keeps a `cx.focus_handle()` (`track_focus`) and handles `escape`, `tab`,
and in Branch `up` and `down`, in `on_key_down`, stopping propagation for all but
`escape`. The field is an `InputState` made per mode for its placeholder (the old one
released, the text and cursor carried over), listening to `change`, `submit`, `focus` and
`blur`. The branch list is an `overflow_y_scrollbar` column with a `ScrollHandle` made in
`init` and attached with `track_scroll`; `scroll_to_item(index)` counts the headers as
children. The repo lookup runs in `cx.spawn`, and `cx.timer.after(100, …)` gives the field
the keyboard once it is drawn. Spinners are `div().frames(SPINNER, 90)`. The chips read in
`cx.spawn`, refresh on `cx.timer.every(8000, …)`, take their width from `on_size_change`
(redrawing when it moves by more than 8px), and keep each `watchFolder` promise to
`cancel()` it.

**Herdr commands**, through `run`: `space.new {folder, machine}` (`machine` is `""` for
this computer), `space.select {id}`, `layout.select {stack, child}`, `layout.show {id}`.

**Programs**, through `exec`, on the space's machine (for the chips, the focused
checkout's):

- `git`, for the dialog: `rev-parse --show-toplevel`,
  `rev-parse --path-format=absolute --git-common-dir`, `worktree list --porcelain`,
  `config --get herdr.branchPrefix`, `check-ref-format --branch`,
  `show-ref --verify --quiet`, `worktree add`, and on `↻ fetch`, through `env`,
  `fetch --all --prune --quiet`. The branch list (`%09` is a tab):

  ```sh
  git for-each-ref --sort=-committerdate --format='%(refname)%09%(upstream:short)%09%(committerdate:unix)%09%(worktreepath)' refs/heads refs/remotes
  ```

  For the chips, the read-only commands above.
- `gh config get -h github.com user`, for the prefix.
- `test -e <path>`, for free folder names.
- `sh -c 'printf %s "$HOME"'`, on another machine only.

It reads `<app home>/settings.json` for `worktrees.directory` (default
`~/.herdr/worktrees`), keeps the mode in shared state `worktrees`, and watches the focused
checkout with `watchFolder`. It reaches the network only through `git fetch`, when
`↻ fetch` is clicked; `git worktree add` runs the repo's hooks, which can.

**Art.** Nine Lucide icons (ISC, `LICENSE-lucide.txt`), drawn with
`svg("mods/worktrees/<name>.svg")`, so they take the text color. Each file is one line,
this wrapper:

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24">…</svg>
```

around:

```text
folder.svg          <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>
git-branch.svg      <path d="M15 6a9 9 0 0 0-9 9V3"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/>
cloud.svg           <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9"/>
arrow-up.svg        <path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>
arrow-down.svg      <path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>
pencil.svg          <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>
plus.svg            <path d="M5 12h14"/><path d="M12 5v14"/>
triangle-alert.svg  <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>
archive.svg         <rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>
```

## Watch out

- **`mod.open` takes only a name.** A key or palette entry can't pass props, so the prefix
  comes from git config or gh, and the mode from shared state.
- **A dialog keeps the size it opened with.** Branch's list needs the room, so every mode
  gets 540 × 360, and menus that open the dialog must pass that size.
- **`InputState` has no placeholder setter.** Changing mode makes a new one: release the
  old one and carry the text and cursor over.
- **The field keeps the keyboard.** Tab, Up and Down still reach the root's `on_key_down`;
  stop their propagation there, and give the field the keyboard back after a row is
  clicked.
- **`scroll_to_item` counts direct children**, headers included.
- **`%(worktreepath)` needs git 2.23** or newer.
- **Return early under `checking()`.** `herdr-app check` runs `init` for real, as the
  dialog with no props; start no programs then.
- **The field isn't drawn until the repo is found.** Give it the keyboard again after
  (`cx.timer.after`).
- **Handle Esc in the view too**, as Herdr's own `worktree` dialog does.
- **The folder must be called `worktrees`.** The icons are read from `mods/worktrees/`.
- **Pass `machine` to `space.new` every time**, `""` for this computer: left out, Herdr
  picks a default (the focused space's machine for keys and clicks), which may not be the
  repo's.
- **Watching a checkout sees everything.** On macOS and Windows the watch is recursive and
  includes ignored folders, so an install in `node_modules` is a stream of changes: wait
  after each one and keep one read running at a time.
- **A linked worktree's index lives in the main repo** (`.git/worktrees/<name>`), so watch
  its git dir as well, or a commit there won't show until the timer.
- **Cancel the old watches** when the focused checkout changes.
- **A rename takes two fields in `-z` status output**: `R  <new path>`, then the old path
  on its own. These files read the old path as one more record, so a staged rename counts
  twice in ✎, and its second count lands in + (or in ⚠ when the old name has a `U` in its
  first two characters, `Utils.js` say). A fresh build should skip the field after an `R`
  or `C` record.
- **Herdr's own entries stay.** The `+` menu's and the space menu's New worktree… open the
  shipped `worktree` mod. This mod doesn't replace them; it has its own key and palette
  entry. A copy of those menus can open it instead, with the props and size above.
- **New branches start from the current checkout's HEAD**, like Herdr's dialog. Random,
  Prefixed and Manual count only local branches as existing, so a branch that is only on a
  remote gets a new local branch of that name from HEAD: Branch is for those. Remote
  branches are as git last fetched them, and so are ↑ and ↓; the chips never fetch.
- **A hook can take minutes.** `git worktree add` runs post-checkout hooks, so it gets 10
  minutes, the most `exec` allows.
- **Names are per repo.** Two repos can each have a `pollock`.
- **Limits.** 65 creatures, then `anchovy-2`, `anchovy-3`…; at most 200 branch rows (type
  to narrow); under 420px the chips drop + and ▣. No control is a placeholder; + and ▣ only
  have tooltips.
- **What it assumes.** git 2.23 or newer on the space's machine; gh there only for the
  prefix; Herdr's `worktrees.directory` setting (default `~/.herdr/worktrees`); a status row
  to put the chips in, and a `git-panel` or `changes` block for them to open. On another
  machine the chips refresh only on the 8 s timer, since `watchFolder` works only here.

## Done when

- `herdr-app check ~/.config/herdr-app/mods/worktrees` passes.
- `cmd-shift-n` opens the dialog and pressing it again closes it; the palette's
  `New Worktree…` opens it too.
- In a repo, the dialog says `New worktree of <repo>` with the four segments, the mode
  used last chosen.
- Random: no prefix shown; the folder is a creature no worktree of the repo uses, and
  `↻ another` changes it; empty, the hint starts `Branch <creature>.`; typing `fix login`
  makes it `Branch fix-login.` with the creature still the folder.
- Prefixed: the prefix sits right against the text; typing `fix login` shows the folder
  `fix-login` and `Branch <prefix>fix-login.`; empty, Enter says `Type a name.`
- Manual: no prefix shown; typing `feat/x y` shows the folder `feat-x-y` and
  `Branch feat/x-y.`
- Branch: `LOCAL` lists every local branch newest first, with `in <folder>` on those
  checked out; `REMOTE` lists the remote ones without a local namesake and never
  `origin/HEAD`. Typing `fix log` keeps only names holding both words. Down from the last
  row goes to the first.
- Branch, with the prefix `you/`, Enter on a remote `origin/you/fix-login`: a worktree
  `fix-login` on a new local branch `you/fix-login` tracking it, and a space on it. On a
  free local branch: a worktree checking it out. On a branch checked out in `pollock`: the
  `pollock` space shows (or opens), and nothing is made.
- `↻ fetch` brings in a branch pushed elsewhere since; with no network, git's error shows
  and the list stays.
- Tab moves Random → Prefixed → Manual → Branch → Random, keeping the text; the next dialog
  opens in the mode used last.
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
  worktree's tooltip starts `Worktree of <repo>`.
- Editing a file there changes ✎ within a second; committing there updates it too.
- Focusing a pane in another repo switches the chips to it; in a folder outside git only
  the folder chip shows.
- Clicking the branch copies it; clicking ✎ shows the Changes panel.
