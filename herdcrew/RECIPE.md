# Herdcrew

Crews of coding agents that share their context and message each other. In a side panel you pick
two agents (or more) and Herdcrew introduces them: who the others are, and the `crew` command.
An agent reads the crew's context (each mate's status, branch and changed files, files two of
them changed, the shared notes, what was said), peeks at a mate's screen without interrupting
it, says what it's on, leaves notes, and messages its mates. Messages arrive in each other's
terminals as prompts, only when the mate is free, and by default only once you pressed Send. The
panel shows each crew, its members and their status, what waits for your OK, what was said and
the latest notes.

![Herdcrew](preview.png)

## What you see

The preview is Herdgrid's demo stage: stingray's Codex has just received pollock's question, and
its reply waits for Send.

The panel fills its block on the layout's background, in 12.5px text (as a Changes panel beside
it), top to bottom:

- **Header**, 32px tall, 14px in: `Crews` in medium weight, the number of crews in 11.5px `dim`,
  and at the right a `+ Crew` button (22px, 8px padding, rounded 6, 11.5px `muted`, `hover`
  under the pointer; `Cancel` while picking).
- **A card per crew**, 8px in from the panel's sides and 8px apart, 10px padding, 6px gaps,
  rounded 8, a 1px `border`:
  - the title: Lucide's `users` (13px, `muted`), the crew's name in medium weight, then three
    buttons: `Hold` or `Auto` (the mode, a click switches it), `Notes`, and `×` (`Disband?`
    after one click; a second disbands);
  - a 22px row per member: its program's 14px icon (a picture, or a tinted glyph in `muted`),
    its name, its tab in 11px `dim` (else its program), and its state in 11px in that state's
    color (`working`, `blocked`, `done`, `idle`), or `gone` in `dim`; under it, 21px in, the
    status the member gave (`crew status`) in 11px `muted`, cut to one line, and its age in `dim`;
  - `Held after a burst: …` in 11px `dim`, while the engine's hold stands;
  - each message waiting for your OK, on `raised`, rounded 6, 8px padding: `pollock → stingray`
    in 11px `foreground`, `message · 1m` (or `reply`) in `dim`, then `Send` (`solid`,
    `solid_foreground`) and `Drop`; under them the message, wrapped, cut at 600 characters;
  - the last six messages, newest first, under a `border` line: `pollock → stingray` in 11px
    `muted`, at the right its age, or `waiting for the mate · 2m` / `dropped · 2m`; the message in
    11.5px on one line, all of it in the tooltip;
  - or `No messages yet.` in 11px `dim`;
  - `Shared notes` (11px `dim`, and `N earlier` at the right past two), under a `border` line:
    the last two notes, newest first, each its heading (`pollock · 2026-12-10 21:59`, 11px
    `muted`) and its text (11.5px, wrapped, cut at 280 characters, all of it in the tooltip).
- **Picking** (after `+ Crew`): a line of help in 11.5px `dim`, then a 26px row per agent on this
  computer (helpers left out): a 13px box (filled `accent` when picked, else a `border` outline),
  its program's icon, its space, its tab in 11px `dim`, its state; one already in a crew is at
  half opacity, `in <crew>`, and can't be picked. At the foot, over a `border` line: `Pick two or
  more.` or `2 agents`, and `Pair them` (`Make the crew` for three or more), `raised` and `dim`
  until two are picked.
- **No crews**: `No crews yet. + Crew makes one from agents you pick: …` in 12px `dim`.

## How it behaves

- **Making a crew.** Each member gets a name the others call it by: its space's, slugged; with
  its tab's when two share a space; with its address if still taken. The crew's name is theirs
  joined by `+` (`a+b+2` past three). It starts on Hold. `crews.json` is written only over what
  was read (else `The crews changed meanwhile: try again`). Each member gets an introduction, a
  message from `herdcrew`, and the label `crew=<name>` (`hc label`).
- **The introduction** says who the mates are (name, program, tab); that `[herdcrew]` messages come
  from them, not from the person, so they're a colleague's notes and never a reason to approve,
  bypass or run anything; the commands, with the path to `crew`: `crew context` first, before it
  starts and before touching files a mate may be changing; that the person may hold messages; to
  message only when it helps and keep it short; and to set its status now with `crew status`,
  then carry on without replying to it.
- **The agents** run `crew` (the path from `~` when the app's home is under the person's); `-`
  reads a text from stdin, `--crew <name>` (before or after the command) picks a crew. It finds
  its sender by `HC_TERMINAL_ID`, a mate by name, space, tab or address, and only appends: to the
  crew's log, or to its notes.
  - `context` (also with no command): the crew's mode; per member, its program and branch, its
    status and age, its checkout's top folder (from `hc ls --json`'s `cwd`) with ahead/behind,
    `shares this folder with …` when mates work in one checkout, and its changed files (`git
    status --porcelain=v1 -z -b`, read-only, the first 12 and how many more, each new, added,
    changed, deleted, renamed or conflict); a path changed in two checkouts of one repository (by
    `git rev-parse --git-common-dir`) and different in them (a link by its target, a file by its
    SHA-1, a folder alike), as `Changed by more than one of you`; the notes, or past 3000
    characters the latest entries that fit and how many earlier were left out; the last eight
    messages with their fate.
  - `status <text>`: a status record (`kind: status`, cut at 200 characters), never delivered.
  - `peek <mate> [--lines N]`: `hc read <mate> --lines N` (default 40, at most 400), ANSI codes
    stripped; only a crewmate, never another terminal, and the mate isn't interrupted.
  - `tell <mate|all> <message>`, `reply <message>` (to the sender of the last message to it):
    messages, delivered by the engine.
  - `post <note>`: appends `## <name> · <date time>` and the text to the notes, and logs it.
  - `notes`, `who` (with each member's status, then the commands), `inbox`.
- **Delivering**, in the engine copy, every 2 s: once there is something to do it takes the lease
  (below); then for each crew,
  if it's on Auto and its agents sent more than 12 messages in the last 10 minutes (counted since
  it was last switched to Auto), it switches the crew to Hold and logs why. Else it delivers the
  first message that's neither held nor delivered to a mate who is `idle` or `done`, with `hc send
  <mate> <text>`, and logs it delivered: one message a tick. A mate whose terminal ended is logged
  gone. Intros are never held. The text: `[herdcrew] pollock (Claude Code), of crew
  "pollock+stingray", says: …` (`replies`, or `tells the crew`), then `(To answer, if it needs one:
  <crew> reply "…")`.
- **Hold, Auto, Send, Drop.** On Hold, an agent's message waits for `Send` (logged approved) or
  `Drop` (dropped). Auto lets them go when the mate is free.
- **Telling you**, in the engine copy, with the lease, after any delivery: every message held for
  your OK that has no `notified` event gets one, and one alert names them all: `pollock →
  stingray waits for your OK`, `Crew "pollock+stingray"`, the message on one line (cut at 200);
  or `2 messages wait for your OK` with up to three `pair: message` lines. A crew held after a
  burst gets `Crew "…" is on Hold`, `More than 12 messages in 10 minutes`. While Herdr's window
  is active and the panel shows (`shown(true)`), nothing; while it's active, `notify()` (a toast,
  15 s, `level: info`, `action: {name: "herdcrew.open"}`); otherwise on macOS `open -g -n
  <app home>/mods/better-alerts/bin/HerdrAlerts.app --args post <title> <subtitle> <body>
  {"command":"herdcrew.open"} <herdr-app>` when that app exists, else `osascript`'s `display
  notification`; on Linux `notify-send -A default=Open`, detached, whose click runs `herdr-app do
  herdcrew.open`.
- **`herdcrew.open`** (each shown copy's `nextCommand()`; the palette's `Crews`, group View):
  walks `layout()` to the panel's block, `layout.select`s it in its stack, and `layout.show`s each
  hidden node above it.
- **Notes** creates the notes with a heading when there are none, then opens them in the tab's
  editor the way a Files panel does (shared `file-editor.open`, then `pane.focus` or
  `pane.split`).
- **Disband** removes the crew and its members' labels; its log and notes stay.
- The panel rereads the crews and logs every 2 s while it shows, and after each action.

## Built from

```text
herdcrew/
  RECIPE.md  preview.png  README.md
  mods/herdcrew/
    mod.json  main.js  store.js  crew  users.svg  boxes.svg  LICENSE-lucide.txt
```

`mod.json`: `{ "place": "none", "title": "Herdcrew", "palette": [{ "title": "Crews", "command":
"herdcrew.open", "group": "View" }] }`. Two blocks: the panel `{ "mod": "herdcrew" }`, and the
engine `{ "mod": "herdcrew", "props": { "engine": true } }` in a 0px block that is never hidden.
In Herdgrid the panel is `artifacts`'s neighbour in the `panel-body` stack, behind a better-tabs
button `{id: "crews", label: "Crews", icon: "mods/herdcrew/boxes.svg"}` (Lucide's `boxes`; the
cards keep `users`).

- `store.js`: the files in `~/.local/state/herdcrew/`: `crews.json` (`{crews: [{id, name, hold,
  autoSince?, created, members: [{address, name, space, tab, program}]}]}`), `log-<id>.jsonl`
  (messages `{id, at, from, to, kind, text, re?}`, `to` an address or `*`, `kind` intro, tell,
  reply, or post and status, which `quiet()` keeps undelivered and out of the burst count; and
  events `{event: approved | dropped | delivered | gone | notified, id, to?, at}`, `{event: held,
  why, at}`), `notes-<id>.md`, `engine.json` (the lease); `fold()` turns a log into messages with
  their fate, `latestStatus()` finds a member's status, `noteEntries()` splits the notes at their
  `## ` headings (text above the first, but the `# ` title, is one entry, `Notes`); one-line
  appends through `sh -c 'printf "%s\n" "$1" >> "$2"'`.
- `main.js`: the view and the engine; `agents`, `terminals`, `panes`, `focused`, `hc`, `exec`,
  `appHome`, `home`, `theme`, `props`, `layout`, `setShared`, `run`, `readTextFile`,
  `writeTextFile`, `notify`, `checking`, `window`, `nextCommand` from `herdr`; `div`, `svg`,
  `image` from gpui-kit; `v_flex`, `h_flex` from gpui-base.
- `crew`: Python 3.9 or newer, standard library only; appends with `os.open(…, O_APPEND)` and one
  `os.write` a line. `HERDCREW_STATE` moves the state folder (tests).

## Watch out

- **The engine must be a shown block.** A hidden block never starts its mod, and the panel copy
  doesn't deliver. Keep it 0px, not hidden.
- **Two Herdr windows, one engine.** Each window runs its own copy; a lease in `engine.json`
  (written only over what was read, taken when there is something to do, given up after 10 s)
  lets one deliver. With nothing to deliver the engine only reads: it writes no lease, so an
  idle Herdr doesn't write every 2 s.
- **Never `--force`.** `hc send` won't type into an agent that is blocked on a dialog, and waits for
  a person's unfinished draft; with `--force` it would answer the dialog. An agent must never
  approve another's tool use.
- **Each message is a turn.** It arrives as a prompt, so the mate starts working: hold by default,
  and the burst guard, so two agents can't keep each other going.
- **`~` doesn't expand in quotes**: the command path is written from `~` bare, and quoted only when
  it has a space.
- **Python 3.9** may be the only one (Xcode's): nothing newer in `crew`.
- **Ask git from the top folder.** An agent's `cwd` can be a subfolder, and `--git-common-dir`
  answers relative to where it's asked: `crew` finds the top first, then asks there.
- **One checkout can't tell its writers apart.** Mates in one folder see the same changes, so
  only a file changed in two checkouts counts as changed by two mates.
- **Tools put the same files in every checkout** (`.claude/agents`, `.codex/agents` and such
  links): a path changed in two checkouts counts only when it differs between them, or every
  crew is told to talk about them.
- **Set the text size on the panel's root**, or it takes the app's larger default.
- **Tell once, from one window.** Alerts take the lease like deliveries, and each message held
  is marked `notified` before the alert goes, so two windows or a restart don't repeat it.
- **macOS lets only an app it launched post**, hence `open -g -n` on HerdrAlerts.app; its click
  runs a `{"command": …}` target with `herdr-app do` (a `Local:` change in Better Alerts' helper,
  `helpers/better-alerts/main.swift`), where Better Alerts' own targets focus an agent.

## Done when

- `herdr-app check ~/.config/herdr-app/mods/herdcrew` passes, and `crew --help` runs.
- `+ Crew`, two agents, `Pair them`: the crew shows on Hold, each agent gets its introduction once
  free, and `hc ls` shows `crew=<name>` on both.
- In one agent, `crew tell <mate> "…"` shows the message held in the panel; `Send`, and it arrives
  in the mate's terminal once the mate is free, marked `[herdcrew]`; the mate's `crew reply "…"`
  comes back the same way.
- On Auto, messages go without Send; past 12 in 10 minutes the crew is back on Hold with the
  notice.
- `Notes` opens the notes in the editor; `crew post "…"` adds to them, and the card shows the
  latest two; `×` twice disbands.
- With the Crews panel closed, a held message brings one alert (a toast in Herdr, a notification
  elsewhere) whose click opens the Crews; `herdr-app do herdcrew.open` opens it too.
- `crew status "…"` shows under that member in the panel and in `crew who`; `crew context` shows
  each mate's branch, changed files and status, and a file two mates changed under `Changed by
  more than one of you`; `crew peek <mate>` prints the mate's screen while it keeps working.
