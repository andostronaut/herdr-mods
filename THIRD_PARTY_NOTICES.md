# Third-party notices

Parts of this repository include or adapt open-source work. Their licenses apply to those
parts, and the original notices are kept here as the licenses require.

| Part | Based on | License | Copyright |
|---|---|---|---|
| `herdtrees/mods/herdtrees/git.js` (`place`, `root`, `tilde`, `slug`, `git`, `repoOf`) and `dialog.js` (the way it makes a checkout and opens a space on it) | the `worktree` mod shipped with the Herdr app | Apache-2.0 (`LICENSE-herdr.txt` beside them) | the Herdr authors |
| `herdline/mods/herdline/git.js` (`tilde`) | the `worktree` mod shipped with the Herdr app | Apache-2.0 (`LICENSE-herdr.txt` beside it) | the Herdr authors |
| `herdline/mods/herdline/status.js` (the chips, `where`, `parseStatus`, `reveal`) | [session-bar](https://github.com/cybertron288/herdr-mods/tree/main/session-bar) at `2ac65c0` | MIT | (c) 2026 cybertron288 |
| `herdtrees/mods/herdtrees/*.svg` (`git-branch`, `cloud`), `herdshelf/mods/herdshelf/*.svg` (`file-text`, `image`, `globe`, `sheet`, `file`, `shapes`), `herdcrew/mods/herdcrew/users.svg`, `herdawake/mods/herdawake/coffee.svg` and `herdline/mods/herdline/*.svg` (`folder`, `git-branch`, `arrow-up`, `arrow-down`, `pencil`, `plus`, `archive`, and `triangle-exclamation-point` as `triangle-alert`) | [Lucide](https://lucide.dev) icons at `c7977ad` | ISC, with some icons from Feather under MIT (`LICENSE-lucide.txt` beside them) | (c) 2026 Lucide Icons and Contributors; (c) 2013-present Cole Bemis |
| `herdrail/mods/herdrail/`, all but `views/rail.js` | [Better Sidebar](https://github.com/munza/herdr-mods/tree/main/better-sidebar) at `35425e6`, which adapts code and icons from Herdr's shipped spaces and agents mods | Apache-2.0 (`LICENSE-better-sidebar.txt` and `NOTICE-better-sidebar.txt` beside it) | Copyright 2026 Tawsif Aqib; the Herdr authors |
| `layouts/herdgrid.json` | Herdr's `main` layout, 0.1.21, cloned and changed | Apache-2.0 | the Herdr authors |
| `mods/herdgrid-new-menu/`, `mods/herdgrid-menu/` | Herdr's shipped `new-menu` and `menu`, 0.1.21 | Apache-2.0 (`LICENSE-herdr.txt` beside each) | the Herdr authors |
| `mods/file-explorer/`, `git-panel/`, `git-diff/`, `project-search/`, `go-to-file/`, `file-editor/`, `editor-links/` | [herdr-powertools](https://github.com/stefanoginella/herdr-powertools) at `25cb4bc`, unchanged | Apache-2.0 (`mods/herdr-powertools.LICENSE`, `.NOTICE`) | Copyright 2026 Stefano Ginella |
| `mods/back-and-forward/` | herdr-powertools at `25cb4bc`, changed (below) | MIT (`LICENSE` in its folder) | (c) 2026 PostHog Inc. |
| `mods/better-tabs/`, `mods/branch-pr/`, `mods/branch-issue/`, `mods/better-alerts/`, `helpers/` (`helpers/better-alerts/` is its `helper/`) | [munza/herdr-mods](https://github.com/munza/herdr-mods) at `35425e6` | Apache-2.0 (`mods/munza-herdr-mods.LICENSE`, `.NOTICE`) | Copyright 2026 Tawsif Aqib |
| `mods/cria-dock-badge/` | [herdr-cria](https://github.com/gsydler/herdr-cria) at `382ec64`, unchanged | Apache-2.0 (`mods/herdr-cria.LICENSE`, `.NOTICE`) | the herdr-cria authors (gsydler) |
| `mods/usage-status/` | [herdr-usage-status](https://github.com/werlang/herdr-usage-status) at `f599fa2` | MIT (`mods/herdr-usage-status.LICENSE`) | (c) 2026 Pablo Werlang |
| `mods/automations/` | [herdr-automations](https://github.com/DnzzL/herdr-automations) at `05e4629`, changed (below) | MIT (`mods/herdr-automations.LICENSE`) | (c) 2026 Thomas Legrand |

## Apache-2.0 (Herdr's shipped mods)

Licensed under the Apache License, Version 2.0; the full text is `LICENSE-herdr.txt`,
copied from the Herdr app into each mod that uses it
([herdtrees](herdtrees/mods/herdtrees/LICENSE-herdr.txt),
[herdline](herdline/mods/herdline/LICENSE-herdr.txt)), and
<https://www.apache.org/licenses/LICENSE-2.0>. herdtrees' files listed above were
modified: they offer four ways to make the worktree (a random sea creature, a name behind a
branch prefix, the branch as typed, or an existing local or remote branch), find the prefix,
and draw their own dialog. herdline's `git.js` keeps only `tilde`.

## Apache-2.0 (Better Sidebar)

herdrail is Better Sidebar under the Apache License, Version 2.0: its text is
[`LICENSE-better-sidebar.txt`](herdrail/mods/herdrail/LICENSE-better-sidebar.txt) and its
notice [`NOTICE-better-sidebar.txt`](herdrail/mods/herdrail/NOTICE-better-sidebar.txt), both
copied from munza/herdr-mods. Its files were modified: renamed for Herdrail, in compact sizes,
with the space menu named by a prop, and with the rail in `views/rail.js`, which is this
repository's own (MIT).

## Herdgrid's other mods

The mods in [`mods/`](mods) are copies of their authors' published mods, at the commits above,
with their licenses and notices beside them. Changed: `better-tabs` (its `+` opens
`herdgrid-new-menu`, one `Local:` line in `views/tab-bar.js`; with `buttonLabels: false` its toolbar
draws icons alone, `Local:` in `views/menu.js` and `views/arrangement.js`; with `bottomBorder:
false` its bar has no line under it, `Local:` in `views/tab-bar.js`), `branch-pr` and
`branch-issue` (with `bare: true` they draw flat, `Local:` in `Panel()` and `PanelHeader()` in
`views/ui.js`), `automations` (the same `bare`, `Local:` in `render()` and `header()`),
`back-and-forward` (its
`top` prop places the arrows in a top bar, `Local:` in `render()`), `better-alerts` (it sets no Dock
badge, `Local:` in `updateBadge`; and its helper runs a `{"command": …}` target's command on a
click, `Local:` in `helpers/better-alerts/main.swift`), `usage-status` (its bar draws only the
gauge, `Local:` in
`render()`, with `hairline` and `anchor` props for its place in the footer, and its panel names the
signed-in Claude, Codex and Copilot accounts, `Local:` in `usage.py`,
`codex-usage.py`, `copilot-usage.mjs` and `detailsSection`), and Herdr's `new-menu` and `menu`, copied as
`herdgrid-new-menu` and `herdgrid-menu` so their New worktree opens `herdtrees`. The rest are
unchanged. `layouts/herdgrid.json` is a changed clone of Herdr's `main` layout (Apache 2.0).

## MIT license text (session-bar)

Copyright (c) 2026 cybertron288

Permission is hereby granted, free of charge, to any person obtaining a copy of this
software and associated documentation files (the "Software"), to deal in the Software
without restriction, including without limitation the rights to use, copy, modify, merge,
publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons
to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or
substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED,
INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR
PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE
FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
DEALINGS IN THE SOFTWARE.
