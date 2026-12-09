# herdr-mods

Mods for the [Herdr app](https://herdr.dev), the desktop window for terminals and coding
agents. Every mod takes its colors from the active theme, so it fits any layout.

Each folder is one mod as [herdr.dev/mods](https://herdr.dev/mods) lists it:
`<name>/mods/<name>/` (the mod), `RECIPE.md` (the brief an agent can rebuild it from),
`preview.png`, a `README.md`, and a `keys.json` when the mod expects keys.

## Mods

| Mod | What it does | Add it |
|---|---|---|
| [worktrees](worktrees) | New worktree four ways: Random (a sea creature, as Orca does: `pollock`, `stingray`…), Prefixed (`you/<name>`), Manual (like Herdr's dialog), or Branch, picked from the repo's local and remote branches. Plus status chips: the worktree you're in, its branch, ↑ ↓, changed, staged and stashes | [herdr.dev/mods/andostronaut/worktrees](https://herdr.dev/mods/andostronaut/worktrees) |

## A closer look

[![worktrees](docs/screenshots/worktrees.png)](worktrees)

The screenshots use made-up projects: the status chips, then the dialog's four modes.

## Install

### One mod, with your agent

Paste this into Claude Code (or any agent) inside Herdr, with the mod's name:

```text
Read ~/.config/herdr-app/AGENTS.md, then add this mod: herdr.dev/mods/andostronaut/<name>
```

The agent reads the mod, tells you what it touches, copies it into
`~/.config/herdr-app/mods/`, merges its keys and checks it.

### Everything, with the script

```sh
git clone https://github.com/andostronaut/herdr-mods.git
cd herdr-mods
./install.sh            # copies every mod into ~/.config/herdr-app/mods
```

The script skips any mod you already have and says so; `--force` replaces them, and
`--link` links the mods instead of copying them, so edits in the clone reach Herdr (a mod
on screen picks them up when it starts again). It runs `herdr-app check` on each one. It
doesn't touch your keys: add them from each folder's `keys.json`.

### One mod by hand

```sh
cp -R worktrees/mods/* ~/.config/herdr-app/mods/
herdr-app check ~/.config/herdr-app/mods/worktrees
```

## License

MIT, see [LICENSE](LICENSE). worktrees adapts the `worktree` mod shipped with the Herdr
app (Apache-2.0) and cybertron288's session-bar (MIT), and uses Lucide's icons (ISC); see
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
