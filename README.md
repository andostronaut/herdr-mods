# herdr-mods

Mods for the [Herdr app](https://herdr.dev), the desktop window for terminals and coding
agents. Every mod takes its colors from the active theme, so it fits any layout.

Each folder is one mod as [herdr.dev/mods](https://herdr.dev/mods) lists it:
`<name>/mods/<name>/` (the mod), `RECIPE.md` (the brief an agent can rebuild it from),
`preview.png`, a `README.md`, and a `keys.json` when the mod expects keys.

## Mods

| Mod | What it does | Add it |
|---|---|---|
| [new-worktree](new-worktree) | New worktree four ways: Random (a sea creature, as Orca does: `pollock`, `stingray`…), Prefixed (`you/<name>`), Manual (like Herdr's dialog), or Branch, picked from the repo's local and remote branches | [herdr.dev/mods/andostronaut/herdr-mods--new-worktree](https://herdr.dev/mods/andostronaut/herdr-mods--new-worktree) |
| [herdline](herdline) | Status chips: the worktree you're in, its branch, ↑ ↓, changed, staged and stashes | [herdr.dev/mods/andostronaut/herdr-mods--herdline](https://herdr.dev/mods/andostronaut/herdr-mods--herdline) |
| [herdrail](herdrail) | Your sidebar with a rail of its own: expanded, munza's Better Sidebar; folded, a card per machine, each space a colored letter square with its PR, needs-you count and work in progress, and its agents' icons beneath | [herdr.dev/mods/andostronaut/herdr-mods--herdrail](https://herdr.dev/mods/andostronaut/herdr-mods--herdrail) |

## A closer look

[![new-worktree](docs/screenshots/new-worktree.png)](new-worktree)

[![herdline](docs/screenshots/herdline.png)](herdline)

<a href="herdrail"><img src="docs/screenshots/herdrail.png" alt="herdrail, folded" width="76"></a>

New Worktree's four modes and the status chips use a made-up project. Herdrail is a real
window's sidebar, folded to its rail, so it shows only letters and icons.

## Install

### One mod, with your agent

Paste this into Claude Code (or any agent) inside Herdr, with the mod's name:

```text
Read ~/.config/herdr-app/AGENTS.md, then add this mod: herdr.dev/mods/andostronaut/herdr-mods--<name>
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
cp -R new-worktree/mods/* ~/.config/herdr-app/mods/
herdr-app check ~/.config/herdr-app/mods/new-worktree
```

## License

MIT, see [LICENSE](LICENSE). new-worktree adapts the `worktree` mod shipped with the Herdr
app (Apache-2.0), herdline adapts cybertron288's session-bar (MIT) and takes one
helper from that Herdr mod, and both use Lucide's icons (ISC). herdrail is munza's Better
Sidebar (Apache-2.0) with a rail of this repo's own. See
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
