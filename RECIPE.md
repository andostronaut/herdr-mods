# Herdgrid

Herdr's main window rebuilt around git work and the agents doing it. The sidebar is Herdrail: each
space with its branch and pull request, worktrees under their checkout, the space's tabs and
agents beneath it, folding to a rail of lettered squares. Above the terminals, a tab bar whose
tabs name themselves and which opens a panel on the right: Files, Changes (a commit graph and
staging), Artifacts (Herdshelf: what the agents wrote), Crews (Herdcrew: agents that message each
other), PRs, Issues and Automations. Below them, a status row with the focused worktree's git
state, ending in Herdawake's On/Off: the computer stays awake while an agent works. Back and
forward sit before the sidebar's fold button, and the usage gauge before Settings. New worktrees
come from one dialog, Herdtrees, four ways. cmd-. folds the sidebar, status row and panel away for
focus, and the desktop says when an agent needs you.

![Herdgrid](preview.png)

## What you see

The preview is staged with made-up projects (`scripts/demo/stage.sh`): the sidebar runs
Herdrail's demo, and the agent in view is a stand-in.

On the theme's `chrome`, no title bar (macOS traffic lights at 12, 16), terminal padding 6 / 18.

- **Sidebar**, a 268px column on the left (it folds to 44, or 76 on macOS):
  - The top bar (46px, a row you drag the window by): back and forward (back-and-forward,
    `{top: true}`: right-aligned, lowered as the tab labels are), then Herdr's fold button
    (`sheet-side` part `top`, 36px); the traffic lights take its left side on macOS.
  - Herdrail's lists view, filling the height: Spaces and Agents tabs with search, sort and + at
    the right, then each machine's spaces. A space row has its color square and name, its branch
    in caption `dim` (not `main`, `master` or its own name), and at the right its pull request's
    icon in the PR's state color; worktrees sit under their checkout with a branch icon,
    indented, without tree lines; the space's tabs and agents hang beneath it (an agent's
    program icon, title, time and state: a spinner working, "Needs you" in `blocked`, a dot
    done, a ring idle). A chevron at the right of a space with rows beneath it folds the space;
    folded, it counts the agents it hides. Folded, the rail: a card per machine, each space a
    lettered square with its PR, needs-you count and spinner, its agents' icons beneath.
  - The footer (32px, a row with a hairline across the top): the machine picker, its icon alone
    (herdrail `{view: "machines"}`), the usage gauge (32px, usage-status), then Settings (herdrail
    `{view: "settings"}`, 36px). Folded, the picker steps aside: the rail has a card per
    machine.
- **Work**, the rest, top to bottom:
  - The tab bar (46px, better-tabs, without a line under it): the active space's tabs, each with
    its program's icon and a name that follows what runs in it (an agent's title, a shell's
    folder), + for the new menu; at the right, a 26px icon button for each panel, its name in the
    tooltip (`buttonLabels: false`): Files, Changes, Artifacts, Crews, PRs, Issues, Automations,
    the open one lit.
  - The terminals (Herdr's `main` block), and on the right, hidden until a button opens it, a
    368px panel (280 to 900) holding one of: Files (file-explorer), Changes (git-panel),
    Artifacts (herdshelf: the worktree's notes, images, pages, tables and PDFs, newest first),
    Crews (herdcrew: each crew's members and their status, the messages waiting for your OK, its
    talk and its latest notes),
    Search (project-search), PRs (branch-pr), Issues (branch-issue), Automations, each drawn flat
    like Artifacts: no frame of its own, and a 32px header with no line under it. 8px margin on
    the right.
  - The status row (28px): herdline's chips (the focused checkout's folder, branch, ↑ ↓,
    changed, staged, conflicts, stashes), and at its end Herdawake's control: a coffee cup, On
    or Off, and a dot that's green while it keeps the computer awake.

## How it behaves

- Agents: working, blocked, done and idle show in the sidebar as Herdrail draws them, in the
  tab bar as each tab's icon state, and in the Dock: the app's badge counts the agents waiting
  on you (cria-dock-badge). An agent that needs you, or finishes while you're looking elsewhere,
  posts a desktop notification (better-alerts): `Claude Code / pollock - NEEDS YOU`, its tab,
  and its question or how its reply began; a click shows that agent with Herdr in front.
- The panel buttons toggle the right panel and pick its child; each space gets back the panel
  it had open. cmd-shift-f shows Search there, and pressed again goes back to Files; f4 /
  shift-f4 go to the next and previous result. Search has no button (cmd-shift-f or the Files
  panel's lens open it), so none is lit while it shows.
- cmd-shift-n, the tab bar's + menu (New worktree…) and a space's menu (New worktree) open
  Herdtrees: Random, Prefixed, Manual or Branch.
- cmd-o opens Go to File; cmd-shift-left / right step back and forward through the spaces and
  tabs you looked at; Cmd-click on a path in a terminal opens it in the tab's file editor, at
  the line it ends with (`src/app.ts:42`).
- In Files: cmd-z undoes a move, rename or Trash for 5 minutes; cmd-alt-c and cmd-alt-shift-c
  copy the path and the relative path.
- cmd-. (or the palette's Focus mode) hides the sidebar, the status row and the panel and shows
  the 8px left margin, so the tab bar and the panes are left; again, it puts back what it
  changed. The tab bar stays: macOS's window buttons sit in its corner, and better-tabs leaves
  them room once the sidebar is gone.
- In Artifacts, a click opens the file in the tab's editor (once in a passing tab, twice to
  keep it, Alt for the other side), and the file the editor shows is lit.
- In Crews, `+ Crew` pairs the agents you pick (or makes a crew of more) and introduces them;
  they share their context and talk with the `crew` command (`context`, `status`, `peek`, `tell`,
  `reply`, `post`). An agent's message waits for `Send` while the crew is on
  Hold, then arrives in its mate's terminal once the mate is free; `Auto` skips the wait.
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
herdtrees/  herdline/  herdrail/       our mods, each also listed on its own
herdshelf/                our Artifacts panel, also listed on its own
herdcrew/                 our Crews panel and the `crew` command, also listed on its own
herdawake/                our keep-awake control, also listed on its own
helpers/                  Go source for branch-pr's and branch-issue's helpers, and Swift for
                          Better Alerts' notifier
keys.json                 the keys its mods expect
scripts/demo/             the staged window the preview is shot from
```

The tree (`root`, a row): `sidebar` (column, 268px, min 44, max 480) holds `sidebar-top` (a row,
46px, `window_drag`: `back-forward` (`back-and-forward` `{top: true}`, weight 1) and
`sidebar-toggle` (`sheet-side` `{part: "top"}`, 36px)), `sidebar-lists` (`herdrail` `{view:
"lists", menu: "herdgrid-menu"}`) and `sidebar-footer` (a row, 32px: `sidebar-machines`
(`herdrail` `{view: "machines"}`, weight 1), `status` (`usage-status` `{hairline: true, anchor:
"bottom_left"}`, 32px) and `sidebar-settings` (`herdrail` `{view: "settings"}`, 36px)). `work`
(column) holds `tabs` (`better-tabs`, 46px, with `buttonLabels: false`, `bottomBorder: false`,
`rememberPanels` and seven panel buttons on `panel` / `panel-body`, the Artifacts button's icon
`mods/herdshelf/shapes.svg` and the Crews button's `mods/herdcrew/users.svg`), `work-body` (a
row: a hidden 8px `sheet-left-margin`, `sheet` with Herdr's `main` and the hidden `panel`
column, 368px, whose `panel-body` stack has `files` (`file-explorer` `{bare: true}`), `changes`
(`git-panel` `{bare: true}`), `artifacts` (`herdshelf`), `search` (`project-search` `{back:
{stack: "panel-body", child: "files"}, bare: true}`), `pull-requests` (`branch-pr` `{bare:
true}`), `linear-issues` (`branch-issue` `{bare: true}`) and `automations` (`automations` `{bare:
true}`), then an 8px `sheet-right-margin`),
`status-row` (row, 28px: `herdline`, weight 1, then `awake`, `herdawake`, 72px), a 0px
`search-keys` (`project-search` `{keys: true, show: {panel, stack, child: "search"}}`), a 0px
`dock-badge` (`cria-dock-badge`), a 0px `focus-keys` (`herdgrid-focus`) and a 0px `alerts`
(`better-alerts`) a 0px `crew-engine` (`herdcrew` `{engine: true}`) and a 0px `awake-engine`
(`herdawake` `{engine: true}`). The root's `link_handlers` is `["editor-links"]`, and its
`preview` `layouts/herdgrid.svg`.

Mods, by source:

- Ours: `herdrail` (its `machines` and `settings` views are the footer's ends), `herdline`,
  `herdtrees`, `herdshelf`, `herdcrew`, `herdawake` (this repo; each has its RECIPE.md),
  and `herdgrid-focus` in `mods/`, which hides the nodes its props name (`hide`, default
  `sidebar`, `status-row`, `panel`) and shows the hidden ones (`show`, default
  `sheet-left-margin`) on `herdgrid-focus.toggle`, keeping what it changed in shared
  `herdgrid-focus` to undo exactly that.
- [herdr-powertools](https://github.com/stefanoginella/herdr-powertools) at `25cb4bc`
  (Apache 2.0; back-and-forward MIT): `file-explorer`, `git-panel`, `git-diff`,
  `project-search`, `go-to-file`, `back-and-forward` (`Local:` `top`, for a top bar: right-aligned,
  lowered, and drawing nothing in a block too narrow for its arrows), `file-editor`, `editor-links`.
- [munza/herdr-mods](https://github.com/munza/herdr-mods) at `35425e6` (Apache 2.0):
  `better-tabs` (its `+` opens `herdgrid-new-menu`, one `Local:` line in `views/tab-bar.js`; and
  with `buttonLabels: false` its toolbar draws icons alone and fits one per 36px, not 100,
  `Local:` in `views/menu.js` and `views/arrangement.js`; with `bottomBorder: false` its bar has
  no line under it, `Local:` in `views/tab-bar.js`),
  `branch-pr` and `branch-issue` (with `bare: true` drawn flat, without their frame and with a
  32px header, `Local:` in `Panel()` and `PanelHeader()` in `views/ui.js`), and `better-alerts`,
  whose Dock badge is turned off (`Local:` in
  `updateBadge`), since cria-dock-badge already sets it and the last call wins.
- [herdr-cria](https://github.com/gsydler/herdr-cria) at `382ec64` (Apache 2.0):
  `cria-dock-badge`.
- [herdr-usage-status](https://github.com/werlang/herdr-usage-status) at `f599fa2` (MIT):
  `usage-status`, drawing only the gauge (`Local:` in `render()`, with `hairline` and `anchor`
  props for its place in the footer), and naming the signed-in
  account after Claude, Codex and GitHub Copilot in its panel (`Local:`: `account()` in
  `usage.py`, `codex-usage.py` and `copilot-usage.mjs`, and `detailsSection`'s `account`).
- [herdr-automations](https://github.com/DnzzL/herdr-automations) at `05e4629` (MIT):
  `automations` (with `bare: true` drawn flat, `Local:` in `render()` and `header()`).
- Herdr's own (Apache 2.0), copied because shipped mods are read-only: `herdgrid-new-menu`
  (`new-menu`, whose New worktree… opens `herdtrees`) and `herdgrid-menu` (`menu`, whose New
  worktree opens it for a space; `herdrail`'s `menu` prop names it).
- Shipped and used as they are: `sheet-side` (the fold button, and its machines popup, which
  Herdrail's picker opens), `sheet-pane` (pane headers) and
  `picker` (Herdrail's search).

Programs: `git` everywhere; `gh` for pull requests (Herdrail's icons, git-panel, Herdtrees,
and the PRs panel through its helper `herdr-pr`); `rg` for search and Go to File; Linear's API
for the Issues panel through its helper `herdr-linear` (with `LINEAR_API_KEY`); DnzzL's
`herdr-automations` for the Automations panel; `claude -p` or `codex exec` when git-panel's
write button is pressed; `pdftoppm` (Poppler) for the file editor's PDF previews, and for its
HTML ones `python3` serving the page to a headless Chrome, Chromium, Brave or Edge; on macOS
`/usr/bin/trash`, `open` and `osascript` for Files and Search; for the gauge, `python3`, `node`
and whichever of `opencode`, `copilot` and Antigravity's CLI are installed; for the alerts,
`hc read` (the agent's screen), `open` and `HerdrAlerts.app` (built with `swiftc` and
`codesign` from Xcode's Command Line Tools) or `osascript`, and on a click `herdr-app do
agent.focus`; for Artifacts, read-only `git` and `sh` with `date -r`; for Crews, `hc send`,
`hc label` and `python3` (3.9 or newer) for the agents' `crew`.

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
  herdr.dev's mods index and GitHub's API for updates once a day. The account it names is read
  on this computer: Claude Code's `oauthAccount.emailAddress` in `~/.claude.json`, Codex's id
  token in `auth.json`, the Copilot CLI's `last_logged_in_user` in `~/.copilot/config.json` (a
  GitHub login). OpenCode and Antigravity keep no account it can read, so their rows show none.
- **Writing a commit message sends the diff.** git-panel's write button runs `claude -p` or
  `codex exec` with the staged diff in the prompt, so the diff goes to that program's provider.
- **Key commands reach shown blocks only.** A block's mod starts the first time it shows, and
  `<mod>.<command>` reaches shown copies only: `search-keys` and `dock-badge` are 0px rather
  than hidden, so project-search's keys and the Dock badge work with the panel closed.
- **A clone of `main` 0.1.21.** It doesn't follow Herdr's updates to `main`, `new-menu` or
  `menu`; compare the copies after an upgrade.
- **Notifications quote the agents.** Better Alerts puts an agent's question, or the start of
  its reply, read from its screen, in a desktop notification: mind it while sharing your
  screen. macOS asks once to allow notifications from Herdr (the notifier's name); refused,
  they come through `osascript` until it's allowed in System Settings > Notifications. Build
  the notifier where it stays: macOS refuses one in a temporary folder.
- **One Dock badge.** `setBadge` is last-call-wins across mods; keep a single mod setting it.
- **macOS first**: the traffic lights, the Keychain, `osascript` and `open`.

## Done when

- `herdr-app check` passes for every folder in `mods/` and our five, and `layout.switch
  {name: "herdgrid"}` shows the sidebar (back and forward before its fold button, the gauge
  before Settings in its footer), the tab bar with its seven panel icons, and the status row
  with the chips.
- Each panel button shows its panel and lights; again hides it. cmd-shift-f shows Search.
- cmd-shift-n, the + menu's New worktree… and a space's menu's New worktree open Herdtrees.
- A space with an open pull request shows its icon in the theme's green (`ansi2`; red for
  conflicts or failed checks, magenta once merged); folding the sidebar shows the rail.
- In a worktree with changes, the status row shows its folder, branch and counts; clicking the
  changed count shows Changes.
- cmd-o opens Go to File; Cmd-click on `src/main.tsx:12` in a terminal opens it at line 12.
- An agent that needs you raises the Dock badge, and, with Herdr behind another window, posts
  a notification whose click shows that agent.
- Artifacts lists a worktree's untracked `NOTES.md` and its branch's committed `.svg`, newest
  first; clicking one opens it in the editor beside the terminal.
- cmd-. hides the sidebar, status row and panel, and cmd-. again brings back exactly those.
- In Crews, pairing two agents introduces them; one's `crew tell <mate> "…"` waits in the panel,
  and after Send arrives in the mate's terminal once it's free.
