# Herdrail

<img src="../docs/screenshots/herdrail.png" alt="Herdrail expanded and folded, with made-up spaces" width="416">

Your Herdr sidebar, with a rail of its own. Expanded, it is munza's
[Better Sidebar](https://github.com/munza/herdr-mods/tree/main/better-sidebar) without its tree
lines, with a search button, and with each pull request as its icon alone (hover it for its
number, Cmd-click it to open it): each space with its branch and pull request, its tabs, agents
and worktrees indented under it, and Spaces and Agents tabs. A chevron at the right of a space
folds it: its tabs and agents go, and a main checkout's worktrees with them, and the chevron
counts the agents it hides, in the color of the most urgent one. Folded, the whole sidebar
becomes a rail that puts three sidebars' rails together:

- **A card per machine**, as falcon-sidebar's rail has: This computer first, then each other
  machine, with a dot for its connection. Click a machine's icon to fold its card to a count of
  its spaces and of the agents there that need you.
- **Each space a square** in its color with its first letter, as over9k-sidebar's rail has, lit
  when shown. A worktree's square is smaller, under its main space's.
- **What Better Sidebar knows**, on each square: how many agents need you (red, top right) or a
  dot when one is done, a spinner while one works (bottom right), and the pull request's icon in
  its state's color (bottom left).
- **Each agent** under its space, as its program's icon: a spinner while it works, a dot when it
  is blocked or done, dimmed when idle.
- Hover anything for its name; a space's also gives its branch and pull request.
- On top, search and `+`, which makes a space; `»` at the bottom unfolds the sidebar.

Search, in the tab bar (before the sort and `+` buttons) and on the rail, opens Herdr's picker,
the one ⌘P opens: type part of a space's or tab's name and go there. Its tooltip names the key
bound to it.

| On the rail | Click | Other |
|---|---|---|
| a space | shows it | Cmd-click (Ctrl-click off macOS) opens its pull request; right-click opens the space menu |
| an agent | focuses it | |
| a machine's icon | folds or unfolds its card | the same fold as the expanded list's |

## Install

Tell your agent:

```text
Read ~/.config/herdr-app/AGENTS.md, then add this mod: herdr.dev/mods/andostronaut/herdr-mods--herdrail
```

Or by hand, from a clone of this repo:

```sh
cp -R herdrail/mods/* ~/.config/herdr-app/mods/
herdr-app check ~/.config/herdr-app/mods/herdrail
```

Then put its lists view in your layout's sidebar column, in place of the spaces block (in a copy
of a shipped layout, since those are restored on every start):

```json
{ "id": "sidebar-lists", "type": "block", "content": { "mod": "herdrail", "props": { "view": "lists" } } }
```

The sidebar column needs `"min": 44` or less to fold. Herdr's sidebar button folds it when
Settings › Look › Sidebar button is set to the rail, and `»` unfolds it; dragging the sidebar's
edge under 160 px shows the rail too. Add `"menu": "<mod>"` to the props to open another mod's
menu on right-click, a copy of Herdr's own `menu`, say; without it, Herdr's `menu` opens.

Two more views are Herdrail's own: `machines` and `settings`, the two ends of Herdr's sidebar
footer (the machine picker, as its icon alone, and Settings with its update dot) as blocks of their own, so a
footer row can hold something between them, such as a usage gauge before Settings. Folded,
`machines` draws nothing, since the rail has a card per machine.

Everything else is Better Sidebar's: its settings in `mod.json`, its other views (`agents`,
`footer`, `panel-toggle`, and the spaces list when `view` is left out) and what it runs. Its
[README](https://github.com/munza/herdr-mods/tree/main/better-sidebar) has them.

## Demo

`"demo": true` in the props draws made-up spaces, agents and pull requests, expanded or folded
as the block's width says (Herdgrid's preview uses it in its sidebar). Add `"pair": true` for
the expanded list beside the rail, as in the picture above. A demo copy runs nothing and writes
nothing, so it leaves your sidebar, its saved choices and Herdr's state alone. Open the pair in
a tab for screenshots:

```sh
herdr-app do tab.new '{"mod":"herdrail","props":{"view":"lists","demo":true,"pair":true}}'
```

## What it runs

Better Sidebar's reads only: `git` for branch and ref facts (never `git status`), `gh` for pull
requests with your own GitHub sign-in, and `hc` for machines. The rail runs nothing of its own:
it draws from what the sidebar already knows.

## Limits

- The rail is the lists view's. A layout that puts the spaces and agents lists in two blocks
  keeps Better Sidebar's own rails there.
- Pull requests are GitHub's only, as in Better Sidebar.
- Its saved choices are its own: after switching from Better Sidebar, the Spaces / Agents tab,
  folded machines and the Recent order start over.
