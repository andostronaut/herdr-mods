# worktrees

![worktrees](../docs/screenshots/worktrees.png)

Git worktrees in Herdr, in two parts: a **New worktree** dialog with four ways to make one,
and **status chips** that show the worktree you're in, its branch and its git state.

## New worktree

Pick a mode at the top of the dialog (or with Tab); it remembers the one you used last.

| Mode | You type | Folder (and space) | Branch |
|---|---|---|---|
| **Random** | nothing, or a branch | a sea creature, as Orca names them: `pollock`, `stingray`… | the creature, or what you typed; no prefix |
| **Prefixed** | a name | the name | `you/<name>` |
| **Manual** | a branch | named after the branch, as Herdr's dialog does | the branch as typed |
| **Branch** | a filter, then pick from the list | named after the branch, without its remote or your prefix | the local branch you pick, or a remote one as a new local branch tracking it |

- `you/` is your prefix: `git config herdr.branchPrefix` when that is set (an empty value
  means none), else the GitHub login gh is signed in as (`gh config get -h github.com user`,
  read from gh's config), else none. Prefixed shows it in front of the field.
- Random picks a creature no worktree of the repo uses yet; **↻ another** picks a different
  one. Spaces in what you type become dashes.
- Folders go under Herdr's `worktrees.directory` (`~/.herdr/worktrees/<repo>/` unless you
  changed it). The lines under the field show the folder and branch you'll get.
- Branch lists the repo's local branches, marking the ones checked out in a worktree, then
  the remote ones that have no local copy, newest first; every word you type must match.
  ↑↓ choose. On a branch that's already checked out, ↵ opens that worktree's space
  instead. **↻ fetch** runs `git fetch --all --prune` first to bring in new remote branches.
- **↵** checks out a branch that exists, or starts a new one from the current checkout's
  HEAD, runs the repo's git hooks as usual (up to 10 minutes), then opens a space on it,
  named after its folder. **esc** closes the dialog.

```sh
git config --global herdr.branchPrefix "me/"   # or set it in one repo only
```

The repo is the one the focused terminal is in, else the focused space's folder. Herdr's
own **New worktree…** entries (the `+` menu, a space's menu) still open Herdr's dialog.

## Status chips

![worktrees status](../docs/screenshots/worktrees-status.png)

The focused pane's checkout, left to right:

| Chip | Meaning | Click |
|---|---|---|
| folder | the worktree: a linked worktree's folder (`pollock`), else the repo's (tooltip: whose worktree, and the path) | copies the path |
| branch | the current branch (tooltip: its upstream) | copies the name |
| ↑ N / ↓ N | commits to push / to pull | opens the Changes panel |
| ✎ N | uncommitted files, untracked included | opens the Changes panel |
| + N | staged files | — |
| ⚠ N | files with merge conflicts | opens the Changes panel |
| ▣ N | stashes | — |

A chip with nothing to count isn't shown; under 420 px wide, + and ▣ are hidden too. They
follow focus, refresh when files in the checkout or its git folder change, and every 8 s
(the only refresh for a space on another machine). The Changes panel is the layout's
`git-panel` block (herdr-powertools), else Herdr's `changes`. Put the part in a status row:

```json
{ "id": "worktree-status", "type": "block", "size": { "weight": 1 }, "content": { "mod": "worktrees", "props": { "part": "status" } } }
```

It draws no background of its own, so it takes the row's.

## Install

Tell your agent:

```text
Read ~/.config/herdr-app/AGENTS.md, then add this mod: herdr.dev/mods/andostronaut/worktrees
```

Or by hand, from a clone of this repo:

```sh
cp -R worktrees/mods/* ~/.config/herdr-app/mods/
herdr-app check ~/.config/herdr-app/mods/worktrees
```

Then add its key from [keys.json](keys.json) to `~/.config/herdr-app/keys.json`, or use the
palette's **New Worktree…**, and put the status block in your layout (above):

```json
{ "global": { "cmd-shift-n": "mod.open:worktrees" } }
```

The mod places itself nowhere (`"place": "none"`): the dialog (540 × 360) opens on top, and
the chips show where a layout puts them. The folder must keep the name `worktrees`: the
chips' icons are read from `mods/worktrees/`.

## What it runs

`git` (the dialog: find the repo, list its worktrees and branches, read `herdr.branchPrefix`,
check the branch name, add the worktree, and fetch when you click ↻ fetch; the chips: read-only `rev-parse`, `status` and the stash
count, without taking locks), `gh config get` (no network), `test -e` for free folder names,
and `sh` for the home folder on another machine. It reads Herdr's `settings.json` for
`worktrees.directory`, keeps the last mode in Herdr's shared state (`worktrees`) and watches
the focused checkout's folder for changes. It reaches the network only through `git fetch`,
when you click ↻ fetch; `git worktree add` runs the repo's hooks, which can too (a
post-checkout hook that installs packages, say).

## Limits

- 65 creatures. Once a repo uses them all, Random's folders become `anchovy-2`, `anchovy-3`…
- Names are unique per repo, not across repos.
- In Random, Prefixed and Manual, only local branches count as existing: a branch that is
  only on a remote gets a new local branch of the same name from HEAD. Use Branch for those.
- A new branch starts from the current checkout's HEAD, not from the default branch.
- Branch shows remote branches as of the last fetch, and at most 200 rows: type to narrow.
- ↑ and ↓ count against the upstream as git last fetched it; the chips don't fetch.
