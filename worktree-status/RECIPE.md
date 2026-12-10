# Worktree Status

A row of status chips for Herdr: the worktree the focused pane is in, its branch, commits to
push and pull, changed, staged and conflicted files, and stashes.

![Worktree Status](preview.png)

## What you see

The preview uses a made-up repo, `acme-web`, focused in its linked worktree `pollock`.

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

It shows no agents: the chips look the same whether agents are working, blocked, done or
idle.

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
it is linked when the common dir's checkout isn't the top level. Its repo is named after
the main checkout's folder (the common dir, less `/.git`); a bare repo kept in
`<project>/.bare` takes the project's name. Outside git there is no git state.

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
worktree-status/
  RECIPE.md      this brief
  preview.png    the screenshot
  README.md      for people; not needed to build
  mods/worktree-status/
    mod.json  main.js  status.js  git.js
    folder.svg  git-branch.svg  arrow-up.svg  arrow-down.svg
    pencil.svg  plus.svg  triangle-alert.svg  archive.svg
    LICENSE-herdr.txt  LICENSE-lucide.txt
```

`mods/worktree-status/mod.json`: `{ "place": "none", "title": "Worktree Status" }`. It has
no keys and no palette entry.

**Props.** None. It is a block in a status row (28px in the author's layout):

```json
{ "id": "worktree-status", "type": "block", "size": { "weight": 1 }, "content": { "mod": "worktree-status" } }
```

**Shipped mods.** None runs inside it. `notify` goes to the layout's notification mod
(`toast` unless the layout names another), and the Changes chips show a block running
herdr-powertools' `git-panel` or Herdr's `changes`. The chips, `where`, `parseStatus` and
`reveal` come from cybertron288's session-bar (MIT), and `git.js`'s `tilde` from Herdr's
shipped `worktree` mod (Apache 2.0, `LICENSE-herdr.txt`).

**Modules.**

- `main.js`: the View. `init` and `render` call `status.js`'s `init(view, cx)` and
  `render(view, cx)`.
- `status.js`: the chips. From `gpui-kit`: `div`, `svg`. From `gpui-base`: `h_flex`. From
  `herdr`: `spaces`, `panes`, `focused`, `exec`, `watchFolder`, `theme`, `home`, `layout`,
  `run`, `notify`, `checking`.
- `git.js`: `READ` (the read-only flags), `tilde` and `repoName`. No imports.

The chips read in `cx.spawn`, refresh on `cx.timer.every(8000, …)`, take their width from
`on_size_change` (redrawing when it moves by more than 8px), and keep each `watchFolder`
promise to `cancel()` it.

**Herdr commands**, through `run`: `layout.select {stack, child}` and `layout.show {id}`.

**Programs**, through `exec`, on the focused checkout's machine: `git`, only for the
read-only commands above. It watches the focused checkout with `watchFolder` and never
reaches the network: the chips don't fetch.

**Art.** Eight Lucide icons (ISC, `LICENSE-lucide.txt`), drawn with
`svg("mods/worktree-status/<name>.svg")`, so they take the text color. Each file is one
line, this wrapper:

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24">…</svg>
```

around:

```text
folder.svg          <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>
git-branch.svg      <path d="M15 6a9 9 0 0 0-9 9V3"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/>
arrow-up.svg        <path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>
arrow-down.svg      <path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>
pencil.svg          <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>
plus.svg            <path d="M5 12h14"/><path d="M12 5v14"/>
triangle-alert.svg  <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>
archive.svg         <rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>
```

## Watch out

- **Return early under `checking()`.** `herdr-app check` runs `init` for real; set no timer
  then.
- **The folder must be called `worktree-status`.** The icons are read from
  `mods/worktree-status/`.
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
- **Limits.** Under 420px the chips drop + and ▣ and cut the branch at 140px. No control is
  a placeholder; + and ▣ only have tooltips.
- **What it assumes.** git on the focused checkout's machine; a status row to put the chips
  in, and a `git-panel` or `changes` block for them to open. ↑ and ↓ are as git last fetched
  them; the chips never fetch. On another machine the chips refresh only on the 8 s timer,
  since `watchFolder` works only here.

## Done when

- `herdr-app check ~/.config/herdr-app/mods/worktree-status` passes.
- In a status row, focused in a linked worktree `pollock` on `you/checkout-flow` that is 3
  ahead and 1 behind, with 3 modified files, 2 staged new ones, 1 untracked and 1 stash, the
  chips read `pollock`, `you/checkout-flow`, `↑ 3`, `↓ 1`, `✎ 6`, `+ 2`, `▣ 1`, and the
  worktree's tooltip starts `Worktree of <repo>`.
- Editing a file there changes ✎ within a second; committing there updates it too.
- Focusing a pane in another repo switches the chips to it; in a folder outside git only
  the folder chip shows.
- Clicking the branch copies it; clicking ✎ shows the Changes panel.
