# Herdgrid's demo stage

Herdgrid's [preview](../../preview.png) is a real Herdr window with nothing real in it: a
made-up project, stand-in agents, Herdrail's demo in the sidebar. It runs beside your own
Herdr without touching it: its own core (`HC_SESSION`), app home, `HOME` and XDG folders, all
in one folder under `/private/tmp`. The idea comes from
[herdr-t3](https://github.com/JinJieBeWater/herdr-t3)'s demo stage; these scripts are smaller
and written for Herdgrid.

```sh
./scripts/demo/stage.sh up      # build the scene and open its window (about a minute)
./scripts/demo/stage.sh crew    # then, for Herdcrew's preview: a second agent and a crew
./scripts/demo/stage.sh shot    # save the window to /private/tmp/herdgrid-demo/shot.png
cp /private/tmp/herdgrid-demo/shot.png preview.png
./scripts/demo/stage.sh down    # close it, stop its core, delete the folder
```

`stage.sh do <command>` runs a command as the demo, such as `stage.sh do herdr-app status`.
`DEMO` picks another folder under `/private/tmp`.

| File | What it makes up |
|---|---|
| `stage.sh` | the stage: the app home with this repo's layout, mods and keys, the window, the scene (the `pollock` worktree with a Claude Code at work, a shell tab, the Changes panel open). Better Alerts stays out, so the demo's agents post nothing on your desktop |
| `repos.sh` | `acme-web`, a small storefront with a few days of commits by Avery Chen, a bare remote, and the worktrees `pollock`, `stingray` and `marlin` with their branches; `pollock` is 2 ahead with work in progress, and has what an agent leaves behind: a plan and a diagram committed on its branch, a note, and two Playwright screenshots that git ignores |
| `fake-agent` | the agents, linked as `claude` and `codex`: each sets its title, prints a transcript and reports a state to Herdr the way agents do (OSC 7501), then waits |
| `usage-stub.py` | what the usage gauge reads instead of a Claude login |
| `crew-seed.py` | Herdcrew's crew for `stage.sh crew`: pollock's Claude Code and stingray's Codex (an idle stand-in it starts), their talk, a note, and a message held for Send |

Needs macOS, Herdr.app in `~/Applications` or `/Applications`, `herdr-app` on the `PATH`, `git`
and `python3`. `down` deletes only a folder `up` made, and stops only a window and a core
started with the demo's own app home and session.
