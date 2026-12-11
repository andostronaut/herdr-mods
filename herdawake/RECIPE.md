# Herdawake

Keeps the computer awake while an agent works, with an On/Off control at the end of Herdgrid's
status row, after Orca's keep-awake control. It starts Off and remembers the choice.

## What you see

- **The control**, right-aligned in its 72px block, 8px from the end: a 20px chip, 7px in, 5px
  gaps, rounded 5, 11.5px text in `muted` (`hover` under the pointer, which is a hand): Lucide's
  `coffee` at 12px (`muted` when On, `dim` when Off), `On` or `Off`, and a 6px dot, `ansi2`
  (green) while a hold runs and `dim` otherwise.
- **Its tooltip** says what it's doing. Off: `Herdawake is off: the computer sleeps as usual.
  Click to keep it awake while an agent works`. On: `Keeping the computer awake: 2 agents
  working.`, or `Keeping the computer awake a little longer: the agents just finished.`, or `On:
  keeps the computer awake while an agent works. None is working now.`; on macOS then `A MacBook
  still sleeps when its lid closes with no display attached.`, and last `Click to turn it off`.
- On Windows the chip shows Off, doesn't click, and its tooltip says it works on macOS and Linux.

## How it behaves

- **The choice** is the shared value `herdawake`, `{ on }`: kept across restarts and seen by
  every window's copies. A click on the control, or `herdawake.toggle` (the palette's `Keep the
  computer awake while agents work`, group View), flips it. Only the engine copy listens for the
  command, so it flips once.
- **The engine** (`props: { engine: true }`), every 2 s:
  - counts the agents whose status is `working`, leaving out sub-agents (`terminals()` with a
    `parent`);
  - while On, with one working, and when the latest hold ends within 60 s (shared
    `herdawake.held`, its end in ms, from any window), starts a hold and sets `herdawake.held` to
    now + 120 s. Holds overlap by a minute, so there's no gap, and they end on their own up to
    two minutes after the work;
  - while Off, if a hold is running, ends them all and sets `herdawake.held` to 0. Closing (Herdr
    quitting, the block going) does the same.
- **A hold** is one program, run with `exec("sh", ["-c", "<hold> >/dev/null 2>&1 &"])`, so exec
  returns at once and the hold outlives exec's limit:
  - macOS: `/usr/bin/caffeinate -i -s /bin/sh -c "sleep 120" herdawake-hold`;
  - Linux: `systemd-inhibit --what=idle:sleep --who=Herdr --why="An agent is working" /bin/sh -c
    "sleep 120" herdawake-hold`.
- **Ending the holds** is `pkill -f` with that whole command line, anchored and escaped:
  `^/usr/bin/caffeinate -i -s /bin/sh -c sleep 120 herdawake-hold$`. Both the command and the
  pattern come from one argument list. The hold's child `sleep` lives out its two minutes
  holding nothing.
- **The control** redraws when what it shows changes (on, held, the working count), checked
  every 2 s. If a hold can't start, the engine logs `herdawake: couldn't keep the computer
  awake: …` once.

## Built from

```text
herdawake/
  RECIPE.md  README.md  preview.png
  mods/herdawake/
    mod.json  main.js  coffee.svg  LICENSE-lucide.txt
```

`mod.json`: `{ "place": "none", "title": "Herdawake", "palette": [{ "title": "Keep the computer
awake while agents work", "command": "herdawake.toggle", "group": "View" }] }`. Two blocks: the
control `{ "mod": "herdawake" }` (Herdgrid: `awake`, 72px, after `herdline` in `status-row`), and
the engine `{ "mod": "herdawake", "props": { "engine": true } }` in a 0px block that is never
hidden (Herdgrid: `awake-engine`, last in `work`).

- `main.js`: `agents`, `terminals`, `exec`, `theme`, `props`, `shared`, `setShared`, `window`,
  `nextCommand`, `checking` from `herdr`; `View`, `div`, `svg` from gpui-kit; `h_flex` from
  gpui-base.
- `coffee.svg`: Lucide's `coffee` (ISC, `LICENSE-lucide.txt`).

## Watch out

- **The engine must be a shown block.** Focus mode hides the status row, and a hidden block's
  copy stops, so the control can't be what holds.
- **Run `sh`, not `/bin/sh`.** exec quietly refuses a path outside the roots it was granted; a
  bare name goes through PATH.
- **Put the hold in the background.** exec waits for its program, 30 s by default and at most
  10 minutes; `&` inside `sh -c` returns at once, and the hold lives on.
- **Never `pkill caffeinate`, nor `pkill -f herdawake-hold`.** Other apps hold `caffeinate` too,
  and an unanchored word matches any program that mentions it: a shell script, an editor, a
  `grep`. Match the hold's whole command line, `^…$`.
- **No `-d`.** The display sleeps as usual; holding it awake is what keep-awake tools get
  complaints about.
- **The lid wins.** A closed MacBook with no display attached sleeps whatever a program asks;
  only `sudo pmset disablesleep 1` stops that, for the whole system, and Herdawake doesn't do it.

## Done when

- `herdr-app check ~/.config/herdr-app/mods/herdawake` passes.
- The status row ends with the coffee cup, `Off` and a grey dot. A click shows `On`; with an
  agent working the dot turns green within 2 s, `pgrep -fl '^/usr/bin/caffeinate -i -s /bin/sh
  -c sleep 120 herdawake-hold$'` lists the hold, and `pmset -g assertions` shows its
  `PreventUserIdleSystemSleep`.
- About a minute later a second hold starts; a click on Off ends both within 2 s, and nothing
  else.
- In focus mode, the holds go on.
