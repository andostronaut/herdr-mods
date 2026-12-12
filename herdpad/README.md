# Herdpad

![Herdpad](../docs/screenshots/herdpad.png)

Your notes, the same in every space, ready to hand to an agent. Open **Pad** from the tab bar to
see them, pinned first, then newest first, and write as many as you like: a plan, a checklist, the
test cards, the copy to use. Each note is a Markdown file in `~/.local/share/herdpad/`.

- **+ Note** writes a note named by today's date, day first (`12-12-2026`, then `12-12-2026-2`),
  and opens it in the file editor.
- A click on a note opens it in the editor. Its title is its first heading.
- Under the pointer, a note offers:
  - **Send**: a list of your open agents, the one in view first, each with its state; a click
    on one gives it the note as a prompt, its text with its path (a very long one as its path
    alone). An agent waiting for you can't be picked; one at work gets it next.
  - **@**: copies the note's path with an @ to paste into an agent's prompt; in Claude Code that
    puts the note in the prompt.
  - **Rename**: a new name for its heading and its file; the editor follows the file.
  - **The pin**: keeps the note at the top of the list, with a pin for its icon; again to unpin.
  - **×**, then **Delete?**: moves it to the Trash.
- It shows what you or your agents write in that folder within a few seconds.

## Install

Tell your agent:

```text
Read ~/.config/herdr-app/AGENTS.md, then add this mod: herdr.dev/mods/andostronaut/herdr-mods--herdpad
```

Or by hand, from a clone of this repo:

```sh
cp -R herdpad/mods/* ~/.config/herdr-app/mods/
herdr-app check ~/.config/herdr-app/mods/herdpad
```

Then give it a block in your layout, a panel for example:

```json
{ "id": "pad", "type": "block", "content": { "mod": "herdpad" } }
```

In [Herdgrid](../README.md#herdgrid) it's behind the tab bar's last button, **Pad**, a pen. Notes
open in herdr-powertools' file editor when it's installed, else in your Markdown app.

## What it runs

- `sh` to list the notes with their times, and to make a new note and rename one (never over an
  existing file); `hc send` to send one; `trash` on macOS, `gio trash` on Linux.
- Nothing reaches the network. The notes stay in `~/.local/share/herdpad/`, out of every
  repository.

## Limits

- This computer only: an agent on another machine can't read the note's path, though Send gives
  it the text.
- Agents get a note when you send it or paste its path (the @ button); nothing types into their
  terminals on its own. Each Send starts a turn for the agent.
