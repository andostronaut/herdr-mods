# Herdgrid

Herdr's main window rebuilt around git work and the agents doing it. The sidebar is Herdrail:
each space with its branch and pull request, worktrees under their checkout, the space's tabs
and agents beneath it, folding to a rail of lettered squares. Above the terminals, a tab bar
whose tabs name themselves and which opens a panel on the right: Files, Changes (a commit graph and
staging), PRs, Issues and Automations. Below them, a status row with the focused worktree's git
state, back and forward, and a usage gauge. New worktrees come from one dialog, four ways.

![Herdgrid](preview.png)

## What you see

The preview is staged with made-up projects (`scripts/demo/stage.sh`): the sidebar runs
Herdrail's demo, and the agent in view is a stand-in.

On the theme's `chrome`, no title bar (macOS traffic lights at 12, 16), terminal padding 6 / 18.

- **Sidebar**, a 268px column on the left (it folds to 44, or 76 on macOS):
  - Herdr's own top bar (46px, `sheet-side` part `top`): the fold button; the traffic lights
    take its row on macOS.
  - Herdrail's lists view, filling the height: Spaces and Agents tabs with search, sort and +
    at the right, then each machine's spaces. A space row has its color square and name, its
    branch in caption `dim` (not `main`, `master` or its own name), and at the right its pull
    request's icon in the PR's state color; worktrees sit under their checkout with a branch
    icon, indented, without tree lines; the space's tabs and agents hang beneath it (an agent's
    program icon, title, time and state: a spinner working, "Needs you" in `blocked`, a dot
    done, a ring idle). A chevron at the right of a space with rows beneath it folds the
    space; folded, it counts the agents it hides. Folded, the rail: a card per machine, each space a lettered square with
    its PR, needs-you count and spinner, its agents' icons beneath.
  - Herdr's own footer (32px, `sheet-side` part `foot`): the machine picker and Settings.
- **Work**, the rest, top to bottom:
  - The tab bar (46px, better-tabs): the active space's tabs, each with its program's icon and
    a name that follows what runs in it (an agent's title, a shell's folder), + for the new
    menu; at the right, buttons for the panels: Files, Changes, PRs, Issues, Automations, the
    open one lit.
  - The terminals (Herdr's `main` block), and on the right, hidden until a button opens it, a
    368px panel (280 to 900) holding one of: Files (file-explorer), Changes (git-panel), Search
    (project-search), PRs (branch-pr), Issues (branch-issue), Automations. 8px margin on the
    right.
  - The status row (28px): herdline's chips filling the left (the focused checkout's folder,
    branch, ↑ ↓, changed, staged, conflicts, stashes), then back and forward (76px), then the
    usage gauge (34px).

## How it behaves

- Agents: working, blocked, done and idle show in the sidebar as Herdrail draws them, in the
  tab bar as each tab's icon state, and in the Dock: the app's badge counts the agents waiting
  on you (cria-dock-badge).
- The panel buttons toggle the right panel and pick its child; each space gets back the panel
  it had open. cmd-shift-f shows Search there, and pressed again goes back to Files; f4 /
  shift-f4 go to the next and previous result. Search has no button (cmd-shift-f or the Files
  panel's lens open it), so none is lit while it shows.
- cmd-shift-n, the tab bar's + menu (New worktree…) and a space's menu (New worktree) open New
  Worktree: Random, Prefixed, Manual or Branch.
- cmd-o opens Go to File; cmd-shift-left / right step back and forward through the spaces and
  tabs you looked at; Cmd-click on a path in a terminal opens it in the tab's file editor, at
  the line it ends with (`src/app.ts:42`).
- In Files: cmd-z undoes a move, rename or Trash for 5 minutes; cmd-alt-c and cmd-alt-shift-c
  copy the path and the relative path.
- A space's chevron folds its tabs and agents away, and a main checkout's worktrees with them;
  folded, it shows how many agents it hides, in the most urgent one's color.
- Herdrail's search button opens Herdr's picker. The worktree chip copies the checkout's path
  and the branch chip the branch; ↑ ↓, changed and conflicts show Changes.
- Settings > Look: pane gaps (4 here), and whether the sidebar button folds to the rail
  (here) or hides the sidebar.

## Built from

```text
layouts/herdgrid.json     the layout (a clone of Herdr's `main` 0.1.21)
layouts/herdgrid.svg      its card in Settings, drawn like the shipped ones
mods/                     the other authors' mods it uses, with their licenses, and two copies
                          of Herdr's menus
new-worktree/  herdline/  herdrail/    our mods, each also listed on its own
helpers/                  Go source for branch-pr's and branch-issue's helpers
keys.json                 the keys its mods expect
scripts/demo/             the staged window the preview is shot from
```

The tree (`root`, a row): `sidebar` (column, 268px, min 44, max 480) holds `sidebar-top`
(`sheet-side` `{part: "top"}`, 46px), `sidebar-lists` (`herdrail`
`{view: "lists", menu: "herdgrid-menu"}`) and `sidebar-footer` (`sheet-side` `{part: "foot"}`,
32px). `work` (column) holds `tabs` (`better-tabs`, 46px, with `rememberPanels` and five panel
buttons on `panel` / `panel-body`), `work-body` (a row: a hidden 8px `sheet-left-margin`,
`sheet` with Herdr's `main` and the hidden `panel` column, 368px, whose `panel-body` stack has
`files` (`file-explorer` `{bare: true}`), `changes` (`git-panel` `{bare: true}`), `search`
(`project-search` `{back: {stack: "panel-body", child: "files"}}`), `pull-requests`
(`branch-pr`), `linear-issues` (`branch-issue`) and `automations` (`automations`), then an 8px
`sheet-right-margin`), `status-row` (row, 28px: `herdline` (weight 1), `back-forward`
(`back-and-forward`, 76px), `status` (`usage-status`, 34px)), a 0px `search-keys`
(`project-search` `{keys: true, show: {panel, stack, child: "search"}}`) and a 0px `dock-badge`
(`cria-dock-badge`). The root's `link_handlers` is `["editor-links"]`, and its `preview`
`layouts/herdgrid.svg`.

Mods, by source:

- Ours: `herdrail`, `herdline`, `new-worktree` (this repo; each has its RECIPE.md).
- [herdr-powertools](https://github.com/stefanoginella/herdr-powertools) at `25cb4bc`
  (Apache 2.0; back-and-forward MIT): `file-explorer`, `git-panel`, `git-diff`,
  `project-search`, `go-to-file`, `back-and-forward`, `file-editor`, `editor-links`.
- [munza/herdr-mods](https://github.com/munza/herdr-mods) at `35425e6` (Apache 2.0):
  `better-tabs` (its `+` opens `herdgrid-new-menu`, one `Local:` line in `views/tab-bar.js`),
  `branch-pr`, `branch-issue`.
- [herdr-cria](https://github.com/gsydler/herdr-cria) at `382ec64` (Apache 2.0):
  `cria-dock-badge`.
- [herdr-usage-status](https://github.com/werlang/herdr-usage-status) at `f599fa2` (MIT):
  `usage-status`, drawing only the gauge (`Local:` in `render()`).
- [herdr-automations](https://github.com/DnzzL/herdr-automations) at `05e4629` (MIT):
  `automations`.
- Herdr's own (Apache 2.0), copied because shipped mods are read-only: `herdgrid-new-menu`
  (`new-menu`, whose New worktree… opens `new-worktree`) and `herdgrid-menu` (`menu`, whose New
  worktree opens it for a space; `herdrail`'s `menu` prop names it).
- Shipped and used as they are: `sheet-side` (top and footer), `sheet-pane` (pane headers) and
  `picker` (Herdrail's search).

Programs: `git` everywhere; `gh` for pull requests (Herdrail's icons, git-panel, New Worktree,
and the PRs panel through its helper `herdr-pr`); `rg` for search and Go to File; Linear's API
for the Issues panel through its helper `herdr-linear` (with `LINEAR_API_KEY`); DnzzL's
`herdr-automations` for the Automations panel; `claude -p` or `codex exec` when git-panel's
write button is pressed; `pdftoppm` (Poppler) for the file editor's PDF previews, and for its
HTML ones `python3` serving the page to a headless Chrome, Chromium, Brave or Edge; on macOS
`/usr/bin/trash`, `open` and `osascript` for Files and Search; for the gauge, `python3`, `node`
and whichever of `opencode`, `copilot` and Antigravity's CLI are installed.

## Watch out

- **Copy the layout, don't link it.** Herdr applies a layout's edits when its own `layouts/`
  folder changes; through a link they arrive seconds late. Mods can be linked.
- **Build the helpers.** branch-pr and branch-issue run Go programs from their `bin/`, built
  from `helpers/` (`install.sh` does it with Go 1.23). Without them those panels say so.
- **Issues needs a key and Automations a scheduler**: `LINEAR_API_KEY` in Herdr's environment
  or the login shell, and DnzzL's `herdr-automations` on the PATH with its launchd agent
  (`herdr-automations service install`).
- **The gauge polls each agent's quota.** usage-status reads Claude Code's login from the
  macOS Keychain and asks Anthropic's usage endpoint every 5 minutes, reads Codex's
  `~/.codex/auth.json` and asks ChatGPT's every 2, and asks the OpenCode, Copilot and
  Antigravity CLIs where they're installed; none of it is a model request. With the optional
  `mod-manager` mod installed (Herdgrid has none), it also shows a Mods button and checks
  herdr.dev's mods index and GitHub's API for updates once a day.
- **Writing a commit message sends the diff.** git-panel's write button runs `claude -p` or
  `codex exec` with the staged diff in the prompt, so the diff goes to that program's provider.
- **Key commands reach shown blocks only.** A block's mod starts the first time it shows, and
  `<mod>.<command>` reaches shown copies only: `search-keys` and `dock-badge` are 0px rather
  than hidden, so project-search's keys and the Dock badge work with the panel closed.
- **A clone of `main` 0.1.21.** It doesn't follow Herdr's updates to `main`, `new-menu` or
  `menu`; compare the copies after an upgrade.
- **macOS first**: the traffic lights, the Keychain, `osascript` and `open`.

## Done when

- `herdr-app check` passes for every folder in `mods/` and our three, and `layout.switch
  {name: "herdgrid"}` shows the sidebar, the tab bar with its five panel buttons, and the status
  row with the chips, back and forward, and the gauge.
- Each panel button shows its panel and lights; again hides it. cmd-shift-f shows Search.
- cmd-shift-n, the + menu's New worktree… and a space's menu's New worktree open New Worktree.
- A space with an open pull request shows its icon in the theme's green (`ansi2`; red for
  conflicts or failed checks, magenta once merged); folding the sidebar shows the rail.
- In a worktree with changes, the status row shows its folder, branch and counts; clicking the
  changed count shows Changes.
- cmd-o opens Go to File; Cmd-click on `src/main.tsx:12` in a terminal opens it at line 12.
- An agent that needs you raises the Dock badge.
