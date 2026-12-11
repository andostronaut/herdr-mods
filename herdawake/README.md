# Herdawake

![Herdawake](../docs/screenshots/herdawake.png)

Keeps your computer awake while an agent works, so a long run doesn't stop because the computer
fell asleep. Its control sits at the end of the status bar: a coffee cup, **On** or **Off**, and
a dot that turns green while it holds the computer awake.

- **On**: while any agent is working, the computer doesn't go to sleep, and for up to two
  minutes after the last one finishes. The display still sleeps as usual.
- **Off**, the default: the computer sleeps as usual.
- A click switches it, and it remembers your choice. Hover it for what it's doing now, for
  example *Keeping the computer awake: 2 agents working*.
- The command palette's **Keep the computer awake while agents work** switches it too
  (`herdawake.toggle`, which you can also give a key in `keys.json`).

## Install

Tell your agent:

```text
Read ~/.config/herdr-app/AGENTS.md, then add this mod: herdr.dev/mods/andostronaut/herdr-mods--herdawake
```

Or by hand, from a clone of this repo:

```sh
cp -R herdawake/mods/* ~/.config/herdr-app/mods/
herdr-app check ~/.config/herdr-app/mods/herdawake
```

Then give it two blocks in your layout: the control, where you want it, and the engine that
keeps the computer awake, a 0px block that is never hidden. A hidden block never starts its
mod, and focus mode hides Herdgrid's status row, so the control alone would stop when you focus.

```json
{ "id": "awake", "type": "block", "size": { "px": 72 }, "content": { "mod": "herdawake" } }
{ "id": "awake-engine", "type": "block", "size": { "px": 0 }, "content": { "mod": "herdawake", "props": { "engine": true } } }
```

In [Herdgrid](../README.md#herdgrid) the control ends the status row.

## What it runs

- On macOS, `caffeinate -i -s`, which comes with macOS: no idle sleep, and no system sleep
  while on power. On Linux, `systemd-inhibit --what=idle:sleep`.
- Each hold lasts two minutes, and while an agent works a new one starts every minute. So a
  Herdr that quits or hangs can't keep the computer awake for more than two minutes. **Off**
  ends the holds at once, matching their exact command line, so no other program is touched.
- Nothing reaches the network.

## Limits

- A MacBook still sleeps when you close its lid with no display attached. macOS lets no program
  stop that, short of turning sleep off for the whole system (`sudo pmset disablesleep 1`),
  which Herdawake doesn't do. With a display attached and on power, macOS keeps a closed
  MacBook running anyway.
- An agent waiting for you (blocked) doesn't count as working.
- macOS and Linux only.
