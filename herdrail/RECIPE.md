# Herdrail

Herdr's sidebar with a rail of its own. Expanded, it is munza's Better Sidebar without its tree
lines, with a search button, and with each pull request as its icon alone: each space with its
branch and pull request, worktrees under their checkout, and Spaces
and Agents tabs with each space's tabs and agents indented beneath it. Folded under 160px, it becomes a rail that brings together
falcon-sidebar's card per machine, over9k-sidebar's lettered squares with each agent's icon and
state, and Better Sidebar's pull request and attention marks.

![Herdrail](preview.png)

## What you see

The preview is the demo (below): made-up spaces, the expanded list beside the rail.

Expanded: Better Sidebar's lists view, as its RECIPE.md describes it
(github.com/munza/herdr-mods, `better-sidebar/`), in compact sizes: space rows 26px (24px
nested), group headers 26px, the tab bar 4px above and below with 2px under its line. No tree lines: a nested row keeps a
24px indent per level, and nothing is drawn in it. At the tab bar's right end, before the sort
menu and New space (on Agents, before the agents' sort menu): search, a 26px button with Herdr's
14px `search` icon in `dim` (`foreground` and `hover` under the pointer), its tooltip "Search
spaces and tabs" with the key bound to `mod.open:picker` in `global` ("(⌘P)").

At a space row's right end, after its PR icon and ahead/behind, when anything hangs beneath it
(tabs, agents, or a main checkout's worktrees): a fold button, 18px tall, rounded 4, with an
11px `chevron-down` in `dim` (`foreground` on `hover`). Folded, `chevron-right` and the number
of agents it hides in caption size, in the color of the most urgent of their states (`blocked`,
`done`, `working`, `idle`; `dim` with none), as an agent's fold button counts its helpers.

Folded, the sidebar column under 160px wide (44px, or 76px on macOS), on `chrome`, top to
bottom:

1. On top, 3px above and below and 2px apart: search (as in the tab bar) and `+`, Better
   Sidebar's New space button (26px buttons, `dim` until hovered).
2. A column that scrolls, its cards centered, 6px apart, 8px below the last:
   - **Pinned agents**, when there are any: a card topped by a `pin` icon, 11px, `dim`, then
     the agents (below).
   - **A card per machine**: This computer, then every other machine Better Sidebar knows, A to
     Z. A card is 36px wide, rounded 10, with a 1px `border` line, 5px above and below and 2px
     between its items, at 55% opacity while its machine isn't connected. On top, the
     machine's icon in a 28px-wide cell, rounded 6: `monitor` for this computer, `server` for
     another, 13px, `dim` (`foreground` on `hover`), with a 5px dot at the cell's top right on
     another machine (`ansi2` connected, else `dim`). A folded card has under its icon, in
     10px, how many spaces the machine has in `dim` and, when agents there need you, how many
     in bold `blocked`.
   - **Each space**, in the expanded list's order, as a 30px cell, rounded 8: `selected` when
     shown (unless one of its agents is focused, which takes the light), else `hover` under the
     pointer. In it, a 22px square, rounded 6 (18px, rounded 5, for a worktree under its main
     space), in the space's avatar color (`space.colors`: `ansi6` #22a99a, `ansi3` #e3814f,
     `ansi4` #5b8def, `ansi5` #8b7cf6, `ansi2` #3fae6a, `ansi1` #d9649a; a `#` color as is;
     else the theme's), its first letter in bold white, 10.5px (9.5px). Over the cell's
     corners:
     - top right: a pill 13px high and at least 13px wide in `blocked`, with how many of its
       agents need you in bold white, 8.5px, `9+` past nine; else, when one is done, a 7px
       `done` dot;
     - bottom right, while one works: a 12px `chrome` disc holding a 9px `spinner` in
       `working`, turning every 900 ms;
     - bottom left, with a pull request: a 12px `chrome` disc holding the PR's 9px icon in its
       color, as Better Sidebar draws them: `pull-request` in `ansi2` (`ansi1` for conflicts or
       failed checks, `ansi3` for changes requested), `draft` in `dim`, `merged` in `ansi5`,
       `closed` in `ansi1`.
   - **Its agents** under each space, pinned ones aside: 26px cells, rounded 7, `selected` when
     focused, else `hover`. The program's 14px icon (at 55% when idle; a 12px `layers` in
     `dim` for a program without one), and over the bottom right a spinner disc (8px spinner)
     while it works, or a 7px dot in `blocked` or `done`.
   - A machine without spaces: `…` while they load, else a `+` that makes one there.
3. A 28px row with `»`, `dim`, `foreground` on hover.

## How it behaves

- Agent states: working is a spinner on the agent and on its space; blocked a red dot on the
  agent and a red count on its space; done a dot on both; idle a dimmed icon and no mark.
- Hover: a space says its name ("(worktree)" after a worktree's), its branch unless it is the
  name, its PR's number, state and title, and how many need you, else working or done; an agent
  its name, state, and its machine when that is another one; a machine its name, connection,
  spaces, how many need you, and "click to fold" or "click to unfold".
- A click on a space shows it (`space.select`). Cmd-click on macOS, Ctrl-click elsewhere, opens
  its pull request in the browser (`cx.open_url`). A right-click opens the space menu: the mod
  named by the block's `menu` prop, else Herdr's `menu`, as a popup, with
  `{tab: "space", target: {id}}`.
- A click on an agent focuses its pane (`pane.focus`).
- A click on a space's chevron folds it: its tabs and agents are hidden, and for a main
  checkout its worktrees with theirs; another click unfolds it. The press neither selects nor
  drags the space. Folds are kept in localStorage `spaces.folded` (spaces that are gone drop
  out at the next click). A folded space lights when it is shown, its hidden focused agent
  notwithstanding, and a folded main checkout lights for a hidden worktree that is shown.
  Next-agent keys skip hidden agents, as they skip a folded machine's.
- A click on a machine's icon folds or unfolds its card. It is the expanded list's fold, kept
  in localStorage `machines.folded`, so both views agree wherever the expanded list shows
  machine headers (once another machine is known).
- Search, in the tab bar or on the rail, opens Herdr's picker (`mod.open {name: "picker"}`),
  the one ⌘P opens, to find a space or tab by name and go to it; running it again closes it.
- `+` makes a space (`space.new`); a machine's empty `+` makes one there (`{machine}`, `""` for
  this computer). `»` widens the sidebar to the width it had (`shared("sidebar.width")`, 268 by
  default).
- Next-agent keys go in the rail's order (`setAgentOrder`).
- Only the spinners move.
- **Demo.** With `"demo": true` in the props, the lists view draws a made-up world (below)
  as it draws the real one, expanded or folded by width. With `"pair": true` too, it draws the
  expanded list (268px) and the rail (76px) side by side, each 552px tall, rounded 10, with a 1px `border` line, 24px
  apart and 24px in from the edges, on `background`, from a made-up world: acme-web with its
  worktrees pollock (shown; an agent working, 2 ahead, PR #42 ready to merge), stingray (an
  agent that needs you, draft #57) and marlin (an idle Codex, merged #38); api-gateway (a
  finished Codex, #61 with failed checks, folded: `views/demo.js`'s `DEMO_FOLDED`); design-docs (a shell); and on devbox, ml-eval (an
  agent working, open #7). Agents' tabs carry their titles. Clicks do nothing. Open one with
  `herdr-app do tab.new '{"mod":"herdrail","props":{"view":"lists","demo":true,"pair":true}}'`.

## Built from

A mod, no layout: Better Sidebar at munza/herdr-mods `35425e6`, the copy this repo's author ran,
with its compact sizes, renamed, and the rail added.

```text
herdrail/
  RECIPE.md      this brief
  README.md      for people; not needed to build
  mods/herdrail/
    main.js  mod.json  mod.schema.json  defaults.js  settings.js
    git/checkouts.js  git/pr-status.js
    views/lists.js  views/spaces.js  views/agents.js  views/rail.js
    views/footer.js  views/panel-toggle.js  views/ui.js  views/find-node.js  views/shortcut.js
    views/bar.js
    views/demo.js  views/source.js
    icons/*.svg (Better Sidebar's 23, and Herdr's search.svg)
    LICENSE-better-sidebar.txt  NOTICE-better-sidebar.txt
```

`mods/herdrail/mod.json`: `{ "$schema": "./mod.schema.json", "version": "3.10.0", "place": "none", "title": "Herdrail" }`.

The block, in the sidebar column (`"min": 44` or less, so it can fold):

```json
{ "id": "sidebar-lists", "type": "block", "content": { "mod": "herdrail", "props": { "view": "lists", "menu": "herdgrid-menu" } } }
```

`menu` is optional. The other views are Better Sidebar's, by `props.view`: none (the spaces list),
`agents`, `footer`, `panel-toggle`; and Herdrail's `machines` and `settings` (`views/bar.js`), the
ends of Herdr's sidebar footer as blocks of their own, each with the footer's hairline (`border_t`
in `border`) on `chrome`. Both buttons are 24px in the 32px footer, 4px clear of its line and of
the window's edge. `machines`: a 24px row, 8px in, rounded 6, 12.5px `muted` (`hover`,
`foreground` under the pointer): `monitor` (or `server` for another machine, 15px), the active
space's machine or "This computer", `chevron-down` (13px); a click opens Herdr's machines popup
(`openOverlay({mod: "sheet-side", kind: "popup", width: 220, height: 320, props: {menu:
"machines"}})`); while the `sidebar` node is under 160px (folded), the icon alone, a 24px button
8px in, rounded 6, `dim`, the machine in its tooltip, and nothing if the block is under 32px wide
(the 44px rail off macOS). `settings`: a 24px `settings` button (15px, `dim`), 8px in from the
right, with a 5px `accent` dot at its top right while an app update waits (`updates()`); a click
runs `app.settings`.

Changes from Better Sidebar:

- Its name: asset paths `mods/herdrail/` (`ui.js`'s `Icon`), `loadSettings("herdrail")`, the
  shared key `herdrail.space-parents`, ids `herdrail-root` and `herdrail-lists`, the title and
  the class.
- `views/rail.js`, new: the class `HerdRail`, made by `lists.js` with its `Spaces` and `Agents`.
  Folded, `lists.js` draws it instead of the two lists as numbers. It renders inside
  `spaces.withFrame` with a frame from `agents.readView()`'s spaces and panes, and reads
  `spaces.ordered()` (rows `{w, tree}`), `machines`, `reconnecting`, `folded`,
  `machineLoading`, `checkoutPRs`, `isPRLinkClick`, `menu`, `newSpaceButton`, and the view's
  `groups` (pinned), `model` and `label`.
- `views/spaces.js` exports `AVATAR_COLORS` and imports `props` for the menu prop;
  `views/agents.js` exports `icon` and `toggleSidebar`.
- The demo: `views/source.js` stands between the views (`spaces.js`, `agents.js`, `lists.js`,
  `rail.js`) and Herdr. It passes `spaces`, `panes`, `agents`, `terminals`, `machines`,
  `focused` and `shared` through, or with `props().demo` returns `views/demo.js`'s made-up
  ones, and then drops `run`, `setShared`, `openOverlay` and `setAgentOrder` and reads and writes
  no local storage (`store` in place of `localStorage`). In demo mode the spaces view's `init`
  seeds its git facts, PR entries and machines (`seedSpaces`) and starts no timers; the agents
  view takes made-up state times (`agentTimes`) and stays expanded; `lists.js`'s `demo()`, for `pair`, lays
  out the two panels, drawing the expanded list through `expanded()` and the rail as folded.
- Space folds: `lists.js` gives `spaces.beneath(w)`, what `under` would draw beneath a space,
  without drawing it. `spaces.grouped()` finds each main checkout's worktree rows (the rows
  after it with a `tree`; sorting keeps them there), skips those of a folded one, and passes
  `foldOf(r, kids)` to `row()`, whose `rowTitle()` adds `foldButton()` to `gitTail()`. The
  states rank by `agents.js`'s `RANK`; `toggleSpaceFold()` saves the set.
- Search: `spaces.searchButton()` (an `IconButton`), first in `headerButtons()` and before the
  agents' sort menu on the Agents tab, and on the rail. `views/shortcut.js` holds Herdr's
  `new-menu` `formatShortcut` for its tooltip; `icons/search.svg` is Herdr's
  (`workspace-chrome`).
- The PR is its icon alone (`spaces.prLink`), 13px in its state's color, without upstream's
  `#42` (`#42 ✓` ready to merge) beside it: the number, state, title and link are in its
  tooltip, and Cmd-click (Ctrl elsewhere) on it opens the PR, as on upstream's number. More
  PRs for the branch still show `+N`.
- Compact sizes, each marked `Herdrail:`: rows 26 / 24 (`rowHeight`), `SIZE.group` 26, the tab
  bar 4 / 4 / 2.
- No tree lines: `ui.js`'s `Rail` returns its 24px step blank (upstream draws `│`, `├` and `└`
  in `input`).

Herdr: Better Sidebar's (spaces, panes, machines, agents, terminals, focused, theme, exec, hc,
watchFolder, window, layout, shared / setShared, localStorage, openOverlay, timers, size
callbacks), with `setAgentOrder` and `keys`, and `run`: `space.select`, `space.new`, `space.move`,
`pane.focus`, `layout.resize`, `mod.open` (the picker). Programs, all Better Sidebar's: `git` (ref metadata only, 10 s
timeouts), `gh` (pull requests, the local sign-in, `--repo` given), `hc` (machines). Art:
Better Sidebar's icons, among them `pin`, `monitor`, `server`, `spinner`, `layers`,
`pull-request`, `draft`, `merged`, `closed`.

## Watch out

- **The rail goes by the block's width**, under 160px, not by a flag: dragging the sidebar's
  edge narrow shows it too.
- **Draw it inside `withFrame`.** `ordered()`, the PR lookups and the branch names read the
  frame; outside one they fall back to slower reads.
- **`Rail` is taken**: `ui.js`'s indent step (upstream's tree-line helper), imported by
  `lists.js`. The rail's class is
  `HerdRail`.
- **Only the lists view folds to this rail.** The spaces-only and agents-only views keep Better
  Sidebar's own compact rails.
- **One thing lit**: a space whose focused agent shows beneath it leaves the light to that
  agent, as in the expanded list.
- **The menu is a prop**, not a fixed name: a published copy can't count on anyone's own copy
  of Herdr's menu.
- **Local storage is per mod**: after switching from Better Sidebar, the tab, the folded
  machines and the Recent order start over.
- **Apache 2.0**: copy Better Sidebar's LICENSE and NOTICE beside it.
- **A demo copy must not write.** Local storage is shared by every copy of the mod, the agent
  order and shared state are the app's, and the list's ordering moves real spaces
  (`space.move`): route every read and write through one module and drop the writes there.

## Done when

- `herdr-app check ~/.config/herdr-app/mods/herdrail` passes.
- Expanded, the sidebar is Better Sidebar's lists view: tabs, branches, PR icons (no numbers),
  worktrees under their checkout, indented without tree lines.
- Folded (the sidebar button, or the edge dragged under 160px), the rail shows `+`, a card for
  This computer with a `monitor` icon, each space as a lettered square in its color, its
  agents' icons beneath, and `»`.
- A space whose branch has an open PR shows the green PR icon at its square's bottom left; one
  with a working agent a spinner at the bottom right; one whose agent is blocked a red `1` at
  the top right.
- Clicking a square shows its space; Cmd-clicking one with a PR opens the PR; right-clicking
  opens the menu named in props, else Herdr's.
- Clicking the machine icon folds its card to its counts, and clicking again unfolds it. With
  other machines known, the expanded list shows that machine folded too (with this computer
  alone it has no machine headers to fold).
- Clicking an agent focuses it; `»` brings the sidebar back to its width.
- A space with rows beneath it has a chevron at its row's right. Clicking it hides them (a main
  checkout's worktrees too) and shows `›` with the count of hidden agents, in the most urgent
  one's color; clicking again brings them back. The fold survives a restart, and the click
  doesn't show the space.
- The demo tab shows the made-up list and rail as the preview does, and after closing it the
  real sidebar has kept its tab, folded machines, space order and agent order.
- Search, expanded on either tab or on the rail, opens the picker; typing a space's name and
  Enter shows it. Hovering it says "Search spaces and tabs (⌘P)" while ⌘P opens the picker.
