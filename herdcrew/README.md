# Herdcrew

![Herdcrew](../docs/screenshots/herdcrew.png)

Crews of coding agents in Herdr that share their context and message each other. Pick two
agents, or more, in the Crews panel, and Herdcrew introduces them: who the others are, and the
`crew` command. Before it starts, an agent reads the crew's context: what each mate is on, its
branch and changed files, files two of them are changing, the shared notes and what was said. It
can look at a mate's screen without interrupting it, ask it a question, or leave a finding in the
notes. You see all of it in the panel, and by default no message reaches an agent until you
press **Send**.

- **+ Crew** lists the agents on this computer: pick two or more, then **Pair them** (or
  **Make the crew**). Each member is introduced to the others once it's free.
- Each crew shows its members, their state and what each says it's on, the messages waiting
  for you (**Send** or **Drop**), the last things said and the latest shared notes, newest
  first; hover one to read all of it.
- **Hold**, the default, keeps every agent's message until you send it; **Auto** lets them go as
  soon as the mate is free. More than 12 messages in 10 minutes and a crew holds again, so two
  agents can't keep each other going.
- **Notes** opens the crew's shared notes in the editor; **×** disbands the crew.
- **When it needs you**, it tells you once: an agent's message held for your **Send**, or a crew
  put back on Hold after a burst. A notification while you're in another app, a toast while
  you're in Herdr, nothing while the Crews panel is on screen. A click on either opens the
  Crews panel, as **Crews** in the command palette does.

What the agents run, as their introduction tells them:

| Command | |
|---|---|
| `crew context` | the crew's shared context: each mate's branch, changed files, ahead/behind and status, files two of them changed, the shared notes and recent messages |
| `crew status "…"` | say what it's on, for its mates and you |
| `crew peek <mate>` | a mate's screen and recent output, read-only: the mate isn't interrupted |
| `crew who` | the crew, its members and their status |
| `crew tell <mate\|all> "…"` | send a message |
| `crew reply "…"` | answer the last message |
| `crew post "…"` | add to the crew's shared notes |
| `crew notes` | read them |
| `crew inbox` | the last messages to it |

Context, status, peeks and notes never interrupt anyone: they're read when an agent asks. A
message arrives in the mate's terminal as a prompt, marked `[herdcrew]` with who sent it, only
when that mate is idle or done: never into a permission dialog, and never over what you're
typing there. The introduction tells each agent that crew messages come from other agents, not
from you, so it weighs them as a colleague's notes and never approves or bypasses anything
because one asks.

## Install

Tell your agent:

```text
Read ~/.config/herdr-app/AGENTS.md, then add this mod: herdr.dev/mods/andostronaut/herdr-mods--herdcrew
```

Or by hand, from a clone of this repo:

```sh
cp -R herdcrew/mods/* ~/.config/herdr-app/mods/
herdr-app check ~/.config/herdr-app/mods/herdcrew
```

Then give it two blocks in your layout: the panel, and the engine that delivers, a 0px block that
is never hidden (a hidden block never starts its mod):

```json
{ "id": "crews", "type": "block", "content": { "mod": "herdcrew" } }
{ "id": "crew-engine", "type": "block", "size": { "px": 0 }, "content": { "mod": "herdcrew", "props": { "engine": true } } }
```

In [Herdgrid](../README.md#herdgrid) the panel is behind the tab bar's **Crews** button. The
folder must keep the name `herdcrew`: introductions point the agents at `mods/herdcrew/crew`.

## What it runs

- `hc send <mate> <message>` to deliver, and `hc label <agent> crew=<name>` to mark the members
  (`hc ls` shows it).
- To tell you something waits: on macOS Better Alerts' `HerdrAlerts.app` when it's built (with
  Herdr's icon, and a click that opens the Crews), else `osascript` (no click); on Linux
  `notify-send`.
- `python3` (3.9 or newer) for `crew`, which only writes in `~/.local/state/herdcrew/`: the
  crews (the panel writes them), and each crew's log (messages and statuses) and notes. For
  `context` it reads each mate's folder from `hc ls` and runs read-only `git` there (`rev-parse`,
  `status`, without locks); for `peek`, `hc read` on that mate alone.
- Nothing reaches the network. The messages, the notes and the log stay in that folder.

## Limits

- Agents on this computer only: `crew` lives in this folder, out of reach of an agent on
  another machine.
- An agent knows its crew from the introduction, and may lose it in a long session; `crew who`
  tells it again.
- A message arrives as a prompt, so each one starts a turn of the mate's. It waits while the
  mate works or needs you.
- One crew per agent.
