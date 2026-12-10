# Herdcrew

![Herdcrew](../docs/screenshots/herdcrew.png)

Crews of coding agents in Herdr that message each other and keep shared notes. Pick two agents,
or more, in the Crews panel, and Herdcrew introduces them: who the others are, and the `crew`
command to talk with. One asks the other a question, gets the answer, leaves a finding in the
crew's notes. You see all of it in the panel, and by default nothing reaches an agent until you
press **Send**.

- **+ Crew** lists the agents on this computer: pick two or more, then **Pair them** (or
  **Make the crew**). Each member is introduced to the others once it's free.
- Each crew shows its members and their state, the messages waiting for you (**Send** or
  **Drop**), and the last things said, newest first; hover one to read all of it.
- **Hold**, the default, keeps every agent's message until you send it; **Auto** lets them go as
  soon as the mate is free. More than 12 messages in 10 minutes and a crew holds again, so two
  agents can't keep each other going.
- **Notes** opens the crew's shared notes in the editor; **×** disbands the crew.

What the agents run, as their introduction tells them:

| Command | |
|---|---|
| `crew who` | the crew, its members, and whether messages wait for you |
| `crew tell <mate\|all> "…"` | send a message |
| `crew reply "…"` | answer the last message |
| `crew post "…"` | add to the crew's shared notes |
| `crew notes` | read them |
| `crew inbox` | the last messages to it |

A message arrives in the mate's terminal as a prompt, marked `[herdcrew]` with who sent it, only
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
- `python3` (3.9 or newer) for `crew`, which only writes in `~/.local/state/herdcrew/`: the
  crews (the panel writes them), and each crew's message log and notes.
- Nothing reaches the network. The messages, the notes and the log stay in that folder.

## Limits

- Agents on this computer only: `crew` lives in this folder, out of reach of an agent on
  another machine.
- An agent knows its crew from the introduction, and may lose it in a long session; `crew who`
  tells it again.
- A message arrives as a prompt, so each one starts a turn of the mate's. It waits while the
  mate works or needs you.
- One crew per agent.
