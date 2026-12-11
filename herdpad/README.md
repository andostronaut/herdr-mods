# Herdpad

![Herdpad](../docs/screenshots/herdpad.png)

Notes for a space, shared with the agents working in it. Open **Pad** from the tab bar to see the
shown space's notes, newest first, and write as many as you like: a plan, a checklist, the test
cards, the copy to use. Each note is a Markdown file in `.herdpad/` in the space's folder, so the
agents there read it like any other file, and can add to it.

- **+ Note** asks for a name, then opens the new note in the file editor, under its heading.
- A click on a note opens it in the editor. Its title is its first heading.
- **@** copies the note's path (`@.herdpad/review-checklist.md`) to paste into an agent's prompt;
  in Claude Code that puts the note in the prompt.
- **×**, then **Delete?**, moves a note to the Trash.
- The list follows the space you're in, and shows what agents write there within a few seconds.

The notes stay out of git: `.herdpad/` holds a `.gitignore` of `*`, so they don't show in commits,
Changes, Artifacts or Herdcrew's context, and nothing in the repo's own settings changes.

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

In [Herdgrid](../README.md#herdgrid) it's behind the tab bar's **Pad** button. Notes open in
herdr-powertools' file editor when it's installed, else in your Markdown app.

## What it runs

- `sh` to list `.herdpad/*.md` with their times, and to make the folder, its `.gitignore` and a
  new note (never over an existing file); `trash` on macOS, `gio trash` on Linux.
- Nothing reaches the network. The notes stay in the space's folder.

## Limits

- Spaces on this computer only.
- The notes belong to the space's folder: two spaces on one folder share them, and removing a
  worktree removes its notes with it.
- Agents find the notes when you point them there (the @ button) or ask them to look in
  `.herdpad/`; nothing types into their terminals.
