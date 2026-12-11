# Herdpad

![Herdpad](../docs/screenshots/herdpad.png)

Notes for a repository, shared by all its worktrees and the agents working in them. Open **Pad**
from the tab bar to see the notes of the repository you're in, newest first, and write as many as
you like: a plan, a checklist, the test cards, the copy to use. Each note is a Markdown file in
`.herdpad/` in the repository's main checkout, so a note written from one worktree shows in all
the others, and the agents in any of them read it like any other file, and can add to it. Outside
git, the notes are the space folder's.

- **+ Note** writes a note named by today's date, day first (`11-12-2026`, then `11-12-2026-2`),
  and opens it in the file editor.
- A click on a note opens it in the editor. Its title is its first heading. Pinned notes come
  first, the latest pinned on top, then the rest, newest first.
- Under the pointer, a note offers:
  - **Send**: the note goes to every agent working in the repository, in any of its worktrees, as
    a prompt, its text with its path (a
    very long one as its path alone). An agent waiting for you is skipped; one at work gets it
    next.
  - **@**: copies the note's full path with an @ to paste into an agent's prompt; in Claude Code
    that puts the note in the prompt, from any worktree.
  - **Rename**: a new name for its heading and its file; the editor follows the file.
  - **The pin**: keeps the note at the top of the list, with a pin for its icon; again to unpin.
  - **×**, then **Delete?**: moves it to the Trash.
- The list follows the pane you're in: its repository's notes, the repository's name beside
  **Pad**.
  It shows what agents write there within a few seconds.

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

- `sh` to list `.herdpad/*.md` with their times, to make the folder, its `.gitignore` and a
  new note, and to rename one (never over an existing file); `hc send` to send one;
  `trash` on macOS, `gio trash` on Linux.
- `git rev-parse` to find a folder's repository (its common git dir), once per folder; Herdrail's
  space-to-repository map for a space whose pane stands outside it.
- Nothing reaches the network. The notes stay in the repository's main checkout.

## Limits

- Folders on this computer only.
- The notes belong to the repository's main checkout: they outlive its worktrees, and outside git
  two spaces on one folder share theirs.
- Agents find the notes when you send one, point them there (the @ button) or ask them to look
  in `.herdpad/`. Each Send starts a turn for each agent working there.
