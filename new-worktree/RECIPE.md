# New Worktree

A New worktree dialog for Herdr with four ways to make one: **Random** names the folder, and
so the space, after a sea creature (`pollock`, `stingray`…) as Orca does, and the branch after
it, with no prefix; **Prefixed** takes a name for the folder and puts your prefix (`you/`) in
front of it for the branch; **Manual** takes the branch as typed and names the folder after
it, like Herdr's own dialog; **Branch** lists the repo's local and remote branches to check
one out, or to go to the worktree one is already in.

![New Worktree](preview.png)

## What you see

The preview uses a made-up repo, `acme-web`: the dialog in each of its four modes.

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

## How it behaves

It shows no agents: the dialog looks the same whether agents are working, blocked, done or
idle.

**Opening.** The palette entry `New Worktree…` (group Git) and the key in `keys.json`,
`cmd-shift-n`, run `mod.open {name: "new-worktree"}`; running it again closes the dialog, and
so does Esc. The field has the keyboard. A menu can open the dialog with
`openOverlay({mod: "new-worktree", kind: "dialog", width: 540, height: 360, props: {space, folder}})`.

**Modes.** Clicking a segment, or Tab anywhere in the dialog, changes the mode (Tab goes
Random → Prefixed → Manual → Branch → Random, Shift-Tab the other way), keeps the text and
gives the field the keyboard. Not while it works. The mode is saved in shared state
`new-worktree` as `{mode}`, and the next dialog opens in it; the first time, Random.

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

## Built from

A mod, no layout. The folder, as herdr.dev/mods lists it:

```text
new-worktree/
  RECIPE.md      this brief
  preview.png    the screenshot
  README.md      for people; not needed to build
  keys.json      the key it expects
  mods/new-worktree/
    mod.json  main.js  dialog.js  git.js
    git-branch.svg  cloud.svg
    LICENSE-herdr.txt  LICENSE-lucide.txt
```

`mods/new-worktree/mod.json`:

```json
{
  "place": "none",
  "title": "New Worktree",
  "overlay": { "kind": "dialog", "width": 540, "height": 360 },
  "palette": [
    {
      "title": "New Worktree…",
      "command": "mod.open",
      "args": { "name": "new-worktree" },
      "group": "Git",
      "words": "worktree branch orca random prefix space checkout"
    }
  ]
}
```

`keys.json`: `{ "global": { "cmd-shift-n": "mod.open:new-worktree" } }`.

**Props.** None from the key or the palette: `mod.open` opens the dialog as an overlay. A
menu's `openOverlay` can pass `{space, folder}`. Herdr adds `overlay`, the id it closes
with: `closeOverlay(props().overlay)`.

**Shipped mods.** None runs inside it; Herdr draws the dialog's frame. `git.js`'s `place`,
`root`, `tilde`, `slug`, `git` and `repoOf`, and the way `dialog.js` makes a checkout and
opens a space on it, come from Herdr's shipped `worktree` mod (Apache 2.0,
`LICENSE-herdr.txt`).

**Modules.**

- `main.js`: the View. `init` and `render` call `dialog.js`'s `init(view, cx)` and
  `render(view, cx)`.
- `dialog.js`: the dialog. From `gpui-kit`: `div`, `svg`. From `gpui-base`: `v_flex`,
  `h_flex`, `InputState`, `Input`, `ScrollHandle`. From `herdr`: `run`, `props`,
  `closeOverlay`, `theme`, `spaces`, `panes`, `exec`, `home`, `checking`, `shared`,
  `setShared`.
- `git.js`: its helpers, `place`, `root`, `tilde`, `slug`, `git`, `repoName`, `repoOf` and
  `prefixOf`. From `herdr`: `panes`, `exec`, `appHome`, `readTextFile`.

The dialog's root keeps a `cx.focus_handle()` (`track_focus`) and handles `escape`, `tab`,
and in Branch `up` and `down`, in `on_key_down`, stopping propagation for all but
`escape`. The field is an `InputState` made per mode for its placeholder (the old one
released, the text and cursor carried over), listening to `change`, `submit`, `focus` and
`blur`. The branch list is an `overflow_y_scrollbar` column with a `ScrollHandle` made in
`init` and attached with `track_scroll`; `scroll_to_item(index)` counts the headers as
children. The repo lookup runs in `cx.spawn`, and `cx.timer.after(100, …)` gives the field
the keyboard once it is drawn. Spinners are `div().frames(SPINNER, 90)`.

**Herdr commands**, through `run`: `space.new {folder, machine}` (`machine` is `""` for
this computer) and `space.select {id}`.

**Programs**, through `exec`, on the space's machine:

- `git`: `rev-parse --show-toplevel`,
  `rev-parse --path-format=absolute --git-common-dir`, `worktree list --porcelain`,
  `config --get herdr.branchPrefix`, `check-ref-format --branch`,
  `show-ref --verify --quiet`, `worktree add`, and on `↻ fetch`, through `env`,
  `fetch --all --prune --quiet`. The branch list (`%09` is a tab):

  ```sh
  git for-each-ref --sort=-committerdate --format='%(refname)%09%(upstream:short)%09%(committerdate:unix)%09%(worktreepath)' refs/heads refs/remotes
  ```

- `gh config get -h github.com user`, for the prefix.
- `test -e <path>`, for free folder names.
- `sh -c 'printf %s "$HOME"'`, on another machine only.

It reads `<app home>/settings.json` for `worktrees.directory` (default
`~/.herdr/worktrees`) and keeps the mode in shared state `new-worktree`. It reaches the
network only through `git fetch`, when `↻ fetch` is clicked; `git worktree add` runs the
repo's hooks, which can.

**Art.** Two Lucide icons (ISC, `LICENSE-lucide.txt`), drawn with
`svg("mods/new-worktree/<name>.svg")`, so they take the text color. Each file is one line,
this wrapper:

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24">…</svg>
```

around:

```text
git-branch.svg      <path d="M15 6a9 9 0 0 0-9 9V3"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/>
cloud.svg           <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9"/>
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
- **The folder must be called `new-worktree`.** The icons are read from `mods/new-worktree/`.
- **Pass `machine` to `space.new` every time**, `""` for this computer: left out, Herdr
  picks a default (the focused space's machine for keys and clicks), which may not be the
  repo's.
- **Herdr's own entries stay.** The `+` menu's and the space menu's New worktree… open the
  shipped `worktree` mod. This mod doesn't replace them; it has its own key and palette
  entry. A copy of those menus can open it instead, with the props and size above.
- **New branches start from the current checkout's HEAD**, like Herdr's dialog. Random,
  Prefixed and Manual count only local branches as existing, so a branch that is only on a
  remote gets a new local branch of that name from HEAD: Branch is for those. Remote
  branches are as git last fetched them.
- **A hook can take minutes.** `git worktree add` runs post-checkout hooks, so it gets 10
  minutes, the most `exec` allows.
- **Names are per repo.** Two repos can each have a `pollock`.
- **Limits.** 65 creatures, then `anchovy-2`, `anchovy-3`…; at most 200 branch rows (type
  to narrow). No control is a placeholder.
- **What it assumes.** git 2.23 or newer on the space's machine; gh there only for the
  prefix; Herdr's `worktrees.directory` setting (default `~/.herdr/worktrees`).

## Done when

- `herdr-app check ~/.config/herdr-app/mods/new-worktree` passes.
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
