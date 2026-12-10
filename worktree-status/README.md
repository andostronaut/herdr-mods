# Worktree Status

![Worktree Status](../docs/screenshots/worktree-status.png)

Status chips for a Herdr status row: the worktree the focused pane is in, its branch and its
git state, left to right:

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
`git-panel` block (herdr-powertools), else Herdr's `changes`.

To make worktrees, see its sibling, [new-worktree](../new-worktree).

## Install

Tell your agent:

```text
Read ~/.config/herdr-app/AGENTS.md, then add this mod: herdr.dev/mods/andostronaut/herdr-mods--worktree-status
```

Or by hand, from a clone of this repo:

```sh
cp -R worktree-status/mods/* ~/.config/herdr-app/mods/
herdr-app check ~/.config/herdr-app/mods/worktree-status
```

Then put it in a status row of your layout:

```json
{ "id": "worktree-status", "type": "block", "size": { "weight": 1 }, "content": { "mod": "worktree-status" } }
```

It draws no background of its own, so it takes the row's. The mod places itself nowhere
(`"place": "none"`) and has no keys: it shows where a layout puts it. The folder must keep
the name `worktree-status`: the icons are read from `mods/worktree-status/`.

## What it runs

`git`, read-only and without taking locks: `rev-parse`, `status` and the stash count. It
watches the focused checkout's folder for changes and never reaches the network.

## Limits

- ↑ and ↓ count against the upstream as git last fetched it; the chips don't fetch.
- Under 420 px wide, + and ▣ are hidden and the branch is cut shorter.
- On another machine the chips refresh only every 8 s: folder watching works only on this
  computer.
