# herdr-mods

**Herdgrid**, a layout for the [Herdr app](https://herdr.dev) built around git work and the
agents doing it, and the mods we wrote for it. Every mod takes its colors from the active
theme.

![Herdgrid](preview.png)

## Herdgrid

- **Herdrail** for a sidebar: each space with its branch and pull request, worktrees under
  their checkout, its tabs and agents beneath it; folded, a rail of lettered squares.
- A **tab bar** whose tabs name themselves after what runs in them, and that opens a panel on
  the right: **Files**, **Changes** (a commit graph, staging and pushing), **PRs**, **Issues**
  (Linear) and **Automations**.
- A **status row**: the focused worktree's folder, branch, ↑ ↓, changed, staged and stashes,
  back and forward, and a usage gauge.
- **New Worktree** four ways from cmd-shift-n, the + menu and a space's menu; **Go to File**
  (cmd-o); search and replace across the project (cmd-shift-f); Cmd-click a path in a terminal
  to open it in the tab's editor; the Dock badge counts the agents waiting on you.

The picture is staged with made-up projects ([scripts/demo](scripts/demo)).

### Install

Paste this into Claude Code (or any agent) inside Herdr:

```text
Read ~/.config/herdr-app/AGENTS.md, then add this layout: herdr.dev/layouts/andostronaut/herdr-mods
```

Or with the script, from a clone:

```sh
git clone https://github.com/andostronaut/herdr-mods.git
cd herdr-mods
./install.sh            # the layout and every mod; --link links the mods, --force replaces
```

Then press ctrl-shift-l until it shows (or `herdr-app do layout.switch '{"name":"herdgrid"}'`),
and add the keys from [keys.json](keys.json) to `~/.config/herdr-app/keys.json`.

### What it needs

- `git`, `gh` signed in (pull requests), `rg` (search, Go to File).
- Go 1.23 to build the PRs and Issues panels' helpers (`install.sh` does it).
- For Issues, a Linear key, `LINEAR_API_KEY`; for Automations, the
  [herdr-automations](https://github.com/DnzzL/herdr-automations) scheduler.
- For the file editor's PDF previews, Poppler.
- macOS for all of it: the traffic lights, the Keychain, `open`, `osascript`.

### What it runs

It runs `git` (fetch, pull and push when you click them), `rg`, `gh` for pull requests, and a
helper that asks Linear's API for the Issues panel. Besides those:

- On its own, the usage gauge polls each agent's quota: Claude Code's login from the Keychain to
  Anthropic's usage endpoint every 5 minutes, Codex's `~/.codex/auth.json` to ChatGPT's
  every 2, and the OpenCode, Copilot and Antigravity CLIs where installed. None of it is a
  model request. Once a day it reads herdr.dev's mods index and GitHub's API for updates.
- When you press git-panel's write button, it runs `claude -p` or `codex exec` with the staged
  diff in the prompt, so the diff goes to that program's provider.

[RECIPE.md](RECIPE.md) has every mod and program.

## Mods

Ours, each also listed on its own:

| Mod | What it does | Add it |
|---|---|---|
| [new-worktree](new-worktree) | New worktree four ways: Random (a sea creature, as Orca does: `pollock`, `stingray`…), Prefixed (`you/<name>`), Manual (like Herdr's dialog), or Branch, picked from the repo's local and remote branches | [herdr.dev/mods/andostronaut/herdr-mods--new-worktree](https://herdr.dev/mods/andostronaut/herdr-mods--new-worktree) |
| [herdline](herdline) | Status chips: the worktree you're in, its branch, ↑ ↓, changed, staged and stashes | [herdr.dev/mods/andostronaut/herdr-mods--herdline](https://herdr.dev/mods/andostronaut/herdr-mods--herdline) |
| [herdrail](herdrail) | Your sidebar with a rail of its own: expanded, munza's Better Sidebar; folded, a card per machine, each space a colored letter square with its PR, needs-you count and work in progress, and its agents' icons beneath | [herdr.dev/mods/andostronaut/herdr-mods--herdrail](https://herdr.dev/mods/andostronaut/herdr-mods--herdrail) |

The others in [mods/](mods), as their authors published them (changes say `Local:`):

| From | Mods |
|---|---|
| [herdr-powertools](https://github.com/stefanoginella/herdr-powertools) | file-explorer, git-panel, git-diff, project-search, go-to-file, back-and-forward, file-editor, editor-links |
| [munza/herdr-mods](https://github.com/munza/herdr-mods) | better-tabs (its + opens Herdgrid's new menu), branch-pr, branch-issue |
| [herdr-cria](https://github.com/gsydler/herdr-cria) | cria-dock-badge |
| [herdr-usage-status](https://github.com/werlang/herdr-usage-status) | usage-status (only its gauge) |
| [herdr-automations](https://github.com/DnzzL/herdr-automations) | automations |
| Herdr | herdgrid-new-menu and herdgrid-menu, copies of its `new-menu` and `menu` that open New Worktree |

## A closer look

[![new-worktree](docs/screenshots/new-worktree.png)](new-worktree)

[![herdline](docs/screenshots/herdline.png)](herdline)

<a href="herdrail"><img src="docs/screenshots/herdrail.png" alt="herdrail, expanded and folded" width="416"></a>

All made-up projects: New Worktree's four modes, the status chips, and Herdrail's demo,
expanded beside its rail.

## One mod

With your agent: `Read ~/.config/herdr-app/AGENTS.md, then add this mod:
herdr.dev/mods/andostronaut/herdr-mods--<name>`. By hand:

```sh
cp -R new-worktree/mods/* ~/.config/herdr-app/mods/
herdr-app check ~/.config/herdr-app/mods/new-worktree
```

## License

MIT, see [LICENSE](LICENSE), for what is ours. The mods in [mods/](mods) keep their authors'
licenses, copied beside them (`<source>.LICENSE`, `.NOTICE`): Apache 2.0 for herdr-powertools,
munza's, herdr-cria's and Herdr's own; MIT for usage-status, automations and back-and-forward.
new-worktree and herdrail adapt Apache 2.0 code (Herdr's `worktree` mod, Better Sidebar),
herdline adapts cybertron288's session-bar (MIT), and the icons are Lucide's (ISC). See
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
