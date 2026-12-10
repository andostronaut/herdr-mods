# herdr-mods

**Herdgrid**, a layout for the [Herdr app](https://herdr.dev) built around git work and the
agents doing it, and the mods we wrote for it. Every mod takes its colors from the active
theme.

![Herdgrid](preview.png)

## Herdgrid

- **Herdrail** for a sidebar: each space with its branch and pull request, worktrees under
  their checkout, its tabs and agents beneath it, a chevron to fold it away; the sidebar
  itself folds to a rail of lettered squares.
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
- For the file editor's previews, Poppler (PDF) and Chrome or another Chromium browser (HTML).
- macOS for all of it: the traffic lights, the Keychain, `open`, `osascript`.

### What it runs

It runs `git` (fetch, pull and push when you click them), `rg`, `gh` for pull requests, and a
helper that asks Linear's API for the Issues panel. Besides those:

- On its own, the usage gauge polls each agent's quota: Claude Code's login from the Keychain to
  Anthropic's usage endpoint every 5 minutes, Codex's `~/.codex/auth.json` to ChatGPT's
  every 2, and the OpenCode, Copilot and Antigravity CLIs where installed. None of it is a
  model request. Only with the optional `mod-manager` mod installed does it also check
  herdr.dev and GitHub for mod updates, once a day.
- When you press git-panel's write button, it runs `claude -p` or `codex exec` with the staged
  diff in the prompt, so the diff goes to that program's provider.

[RECIPE.md](RECIPE.md) has every mod and program.

## Mods

Ours, each also listed on its own:

| Mod | What it does | Add it |
|---|---|---|
| [new-worktree](new-worktree) | New worktree four ways: Random (a sea creature, as Orca does: `pollock`, `stingray`…), Prefixed (`you/<name>`), Manual (like Herdr's dialog), or Branch, picked from the repo's local and remote branches | [herdr.dev/mods/andostronaut/herdr-mods--new-worktree](https://herdr.dev/mods/andostronaut/herdr-mods--new-worktree) |
| [herdline](herdline) | Status chips: the worktree you're in, its branch, ↑ ↓, changed, staged and stashes | [herdr.dev/mods/andostronaut/herdr-mods--herdline](https://herdr.dev/mods/andostronaut/herdr-mods--herdline) |
| [herdrail](herdrail) | Your sidebar with a rail of its own: expanded, munza's Better Sidebar, with a chevron that folds a space; folded, a card per machine, each space a colored letter square with its PR, needs-you count and work in progress, and its agents' icons beneath | [herdr.dev/mods/andostronaut/herdr-mods--herdrail](https://herdr.dev/mods/andostronaut/herdr-mods--herdrail) |

The others in [mods/](mods), as their authors published them (changes say `Local:`), from
[herdr-powertools](https://github.com/stefanoginella/herdr-powertools),
[munza/herdr-mods](https://github.com/munza/herdr-mods),
[herdr-cria](https://github.com/gsydler/herdr-cria),
[herdr-usage-status](https://github.com/werlang/herdr-usage-status),
[herdr-automations](https://github.com/DnzzL/herdr-automations) and Herdr itself:

| Mod | From | What it does |
|---|---|---|
| file-explorer | herdr-powertools | The Files panel: file-type icons, git marks, drag to move, right-click file actions |
| git-panel | herdr-powertools | The Changes panel: commit graph, stage and commit, fetch, pull and push, GitHub checks |
| git-diff | herdr-powertools | A diff pane for the working tree, commits, branches and a file's history; stages single hunks |
| project-search | herdr-powertools | Search and replace across the project with ripgrep, in the same panel |
| go-to-file | herdr-powertools | A fuzzy file finder; `name:12` opens at a line |
| file-editor | herdr-powertools | An editor pane beside the terminal: tabs, two sides, previews of Markdown, images, PDF, CSV, SVG and HTML |
| editor-links | herdr-powertools | Cmd-click on a path in a terminal opens it in file-editor |
| back-and-forward | herdr-powertools | Back and forward through the spaces and tabs you looked at |
| better-tabs | munza/herdr-mods | The tab bar: draggable tabs that name themselves, and the panel buttons; its + opens herdgrid-new-menu |
| branch-pr | munza/herdr-mods | The PRs panel: the branch's and the repo's pull requests, checks, comments, files, merge and close |
| branch-issue | munza/herdr-mods | The Issues panel: the branch's Linear issues, their state, comments and worktrees |
| cria-dock-badge | herdr-cria | How many agents wait on you, sub-agents too, on Herdr's Dock icon |
| usage-status | herdr-usage-status | The usage gauge at the end of the status row, with a panel on click (only the gauge: upstream draws a whole status line) |
| automations | herdr-automations | The Automations panel: scheduled agent prompts, what ran while you were away, run one now, pause them all |
| herdgrid-new-menu | Herdr | The tab bar's + menu: Herdr's `new-menu`, whose New worktree… opens New Worktree |
| herdgrid-menu | Herdr | A space's menu: Herdr's `menu`, whose New worktree opens New Worktree for that space |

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
