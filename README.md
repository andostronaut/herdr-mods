# herdr-mods

**Herdgrid**, a layout for the [Herdr app](https://herdr.dev) built around git work and the
agents doing it, and the mods we wrote for it. Every mod takes its colors from the active
theme.

![Herdgrid](preview.png)

## Herdgrid

- **Herdrail** for a sidebar: each space with its branch and pull request, worktrees under
  their checkout, its tabs and agents beneath it, a chevron to fold it away; the sidebar
  itself folds to a rail of lettered squares.
- A **tab bar** whose tabs name themselves after what runs in them, with icon buttons (named on
  hover) for a panel on the right: **Files**, **Changes** (a commit graph, staging and pushing),
  **Artifacts**, **Crews**, **Pad**, **PRs**, **Issues** (Linear) and **Automations**.
- **Herdshelf** behind the Artifacts button: the plans, notes, screenshots and reports your
  agents wrote in the worktree in view, newest first, a click away from the editor.
- **Herdcrew** behind the Crews button: pair agents, or make a crew of more, so they share their
  context (what each is on, its branch and changed files, the notes, a peek at a mate's screen)
  and message each other; their messages wait for your OK until you switch a crew to
  Auto.
- **Herdpad** behind the Pad button: notes for the space you're in, as many as you like, kept in
  `.herdpad/` in its folder, where its agents read them (the @ button copies a note's path for a
  prompt). They stay out of git.
- **Focus mode** (cmd-.): the sidebar, status row and panel step aside, and the same key brings
  them back.
- **Herdawake** at the end of the status row: while it's On, the computer stays awake as long
  as an agent is working, so a long run doesn't stop because the computer fell asleep.
- **Notifications** on your desktop when an agent needs you, or finishes while you're elsewhere,
  saying what it asked or did; a click opens that agent (munza's Better Alerts).
- A **status row**: the focused worktree's folder, branch, ↑ ↓, changed, staged and stashes,
  and at its end the usage gauge, before Herdawake.
- **Herdtrees**, a new worktree four ways, from cmd-shift-n, the + menu and a space's menu;
  **Go to File** (cmd-o); search and replace across the project (cmd-shift-f); Cmd-click a path
  in a terminal to open it in the tab's editor; the Dock badge counts the agents waiting on you.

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
- For notifications with Herdr's icon and a click that opens the agent, Xcode's Command Line
  Tools (`swiftc`), which `install.sh` uses to build Better Alerts' notifier; without them they
  come through `osascript`. macOS asks once to allow notifications from Herdr.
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
- When an agent needs you or finishes, Better Alerts reads its screen (`hc read`) and puts its
  question, or how its reply began, in the notification, so that text shows on your desktop
  and in Notification Centre. It reaches no network.
- Herdcrew types one agent's message into another's terminal (`hc send`), once you pressed
  Send, unless the crew is on Auto. Messages and notes stay in `~/.local/state/herdcrew/`.
- Herdawake, while On and an agent works, runs `caffeinate -i -s` (macOS) or `systemd-inhibit`
  (Linux), two minutes at a time.

[RECIPE.md](RECIPE.md) has every mod and program.

## Mods

Ours, each also listed on its own:

| Mod | What it does | Add it |
|---|---|---|
| [herdtrees](herdtrees) | New worktree four ways: Random (a sea creature, as Orca does: `pollock`, `stingray`…), Prefixed (`you/<name>`), Manual (like Herdr's dialog), or Branch, picked from the repo's local and remote branches | [herdr.dev/mods/andostronaut/herdr-mods--herdtrees](https://herdr.dev/mods/andostronaut/herdr-mods--herdtrees) |
| [herdline](herdline) | Status chips: the worktree you're in, its branch, ↑ ↓, changed, staged and stashes | [herdr.dev/mods/andostronaut/herdr-mods--herdline](https://herdr.dev/mods/andostronaut/herdr-mods--herdline) |
| [herdshelf](herdshelf) | The worktree's artifacts in a side panel, newest first: the plans, notes, reviews, screenshots and reports your agents wrote; a click opens one in the file editor | [herdr.dev/mods/andostronaut/herdr-mods--herdshelf](https://herdr.dev/mods/andostronaut/herdr-mods--herdshelf) |
| [herdcrew](herdcrew) | Crews of agents that share their context (status, branch, changed files, notes, a peek at a mate's screen) and message each other: pick two or more, and Herdcrew introduces them and the `crew` command; messages wait for your OK by default, and a notification tells you when one does | [herdr.dev/mods/andostronaut/herdr-mods--herdcrew](https://herdr.dev/mods/andostronaut/herdr-mods--herdcrew) |
| [herdawake](herdawake) | Keeps the computer awake while an agent works, with an On/Off control at the end of the status row; two-minute holds, renewed while the work goes on | [herdr.dev/mods/andostronaut/herdr-mods--herdawake](https://herdr.dev/mods/andostronaut/herdr-mods--herdawake) |
| [herdpad](herdpad) | Notes for a space, shared with its agents: a Pad panel listing the space's notes, Markdown files in `.herdpad/` in its folder, kept out of git; + Note, open in the editor, copy a note's @path for a prompt | [herdr.dev/mods/andostronaut/herdr-mods--herdpad](https://herdr.dev/mods/andostronaut/herdr-mods--herdpad) |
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
| project-search | herdr-powertools | Search and replace across the project with ripgrep, in the same panel, flat (`bare: true`) |
| go-to-file | herdr-powertools | A fuzzy file finder; `name:12` opens at a line |
| file-editor | herdr-powertools | An editor pane beside the terminal: tabs, two sides, previews of Markdown, images, PDF, CSV, SVG and HTML |
| editor-links | herdr-powertools | Cmd-click on a path in a terminal opens it in file-editor |
| better-tabs | munza/herdr-mods | The tab bar: draggable tabs that name themselves, and the panel buttons, here as icons (`buttonLabels: false`) over no bottom line (`bottomBorder: false`); its + opens herdgrid-new-menu |
| branch-pr | munza/herdr-mods | The PRs panel: the branch's and the repo's pull requests, checks, comments, files, merge and close; flat here, like the other panels (`bare: true`) |
| branch-issue | munza/herdr-mods | The Issues panel: the branch's Linear issues, their state, comments and worktrees; flat here (`bare: true`) |
| cria-dock-badge | herdr-cria | How many agents wait on you, sub-agents too, on Herdr's Dock icon |
| usage-status | herdr-usage-status | The usage gauge, at the end of the status row before Herdawake, with a panel on click that names each signed-in account (only the gauge: upstream draws a whole status line) |
| automations | herdr-automations | The Automations panel: scheduled agent prompts, what ran while you were away, run one now, pause them all; flat here (`bare: true`) |
| herdgrid-new-menu | Herdr | The tab bar's + menu: Herdr's `new-menu`, whose New worktree… opens Herdtrees |
| herdgrid-menu | Herdr | A space's menu: Herdr's `menu`, whose New worktree opens Herdtrees for that space |
| better-alerts | munza/herdr-mods | Desktop notifications when an agent needs you or finishes while you're elsewhere; a click opens it (its Dock badge is left to cria-dock-badge). Its notifier also posts Herdcrew's, whose click opens the Crews |
| herdgrid-focus | Herdgrid | Focus mode: cmd-. or the palette hides the sidebar, status row and panel, and brings them back |

## A closer look

[![herdtrees](docs/screenshots/herdtrees.png)](herdtrees)

[![herdline](docs/screenshots/herdline.png)](herdline)

<a href="herdrail"><img src="docs/screenshots/herdrail.png" alt="herdrail, expanded and folded" width="416"></a>

<a href="herdshelf"><img src="docs/screenshots/herdshelf.png" alt="herdshelf beside the file editor" width="480"></a>

[![herdawake](docs/screenshots/herdawake.png)](herdawake)

<a href="herdpad"><img src="docs/screenshots/herdpad.png" alt="herdpad: a space's notes beside the one open in the editor" width="640"></a>

<a href="herdcrew"><img src="docs/screenshots/herdcrew.png" alt="herdcrew: a crew's members with their status, a reply waiting for Send, its talk and its shared notes" width="640"></a>

All made-up projects: Herdtrees' four modes, the status chips, Herdrail's demo expanded beside its
rail, Herdshelf beside the editor showing one of its screenshots, and a crew of two whose latest
reply waits for Send, Herdawake keeping the computer awake for a working agent, and a space's Pad
notes beside the one being written.

## One mod

With your agent: `Read ~/.config/herdr-app/AGENTS.md, then add this mod:
herdr.dev/mods/andostronaut/herdr-mods--<name>`. By hand:

```sh
cp -R herdtrees/mods/* ~/.config/herdr-app/mods/
herdr-app check ~/.config/herdr-app/mods/herdtrees
```

## License

MIT, see [LICENSE](LICENSE), for what is ours. The mods in [mods/](mods) keep their authors'
licenses, copied beside them (`<source>.LICENSE`, `.NOTICE`): Apache 2.0 for herdr-powertools,
munza's (Better Alerts included), herdr-cria's and Herdr's own; MIT for usage-status and automations.
herdtrees and herdrail adapt Apache 2.0 code (Herdr's `worktree` mod, Better Sidebar),
herdline adapts cybertron288's session-bar (MIT), and the icons are Lucide's (ISC). See
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
