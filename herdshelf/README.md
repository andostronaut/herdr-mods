# Herdshelf

![Herdshelf](../docs/screenshots/herdshelf.png)

The artifacts of the worktree you're in, newest first, for a Herdr side panel: the plans, notes
and reviews your agents wrote, their screenshots and diagrams, PDFs, HTML reports and tables.
A click opens one in the tab's file editor, the way the Files panel does.

| Kind | Files |
|---|---|
| note | `.md`, `.mdx`, `.markdown` |
| image | `.png`, `.jpg`, `.jpeg`, `.gif`, `.webp`, `.svg` |
| page | `.html`, `.htm` |
| table | `.csv`, `.tsv` |
| PDF | `.pdf` |

What's on the shelf: those files that git shows as new or changed in the working tree, or as
added or changed on this branch since it left the branch it merges into (origin's default
branch, else `main` or `master`), and the screenshots Playwright's MCP server saves in
`.playwright-mcp/`, which git usually ignores. Code isn't on the shelf.

Each row has the kind's icon, the file, its folder, its state (**U** new, **A** added, **M**
changed, **•** committed on this branch) and how long ago it changed. The file the editor shows
is lit.

- **Click** opens it in the tab's editor (Power Tools' `file-editor`) in a passing tab;
  **double-click** keeps it open; **Alt-click** opens it on the editor's other side. Without
  `file-editor`, a file on this computer opens in its default app.
- It follows the focused terminal's worktree, as the Changes panel does. It reads it again
  when files there change (on this computer) and every 20 s while shown, and waits while
  Herdr's window is covered.

## Install

Tell your agent:

```text
Read ~/.config/herdr-app/AGENTS.md, then add this mod: herdr.dev/mods/andostronaut/herdr-mods--herdshelf
```

Or by hand, from a clone of this repo:

```sh
cp -R herdshelf/mods/* ~/.config/herdr-app/mods/
herdr-app check ~/.config/herdr-app/mods/herdshelf
```

Then put it in a panel of your layout:

```json
{ "id": "artifacts", "type": "block", "content": { "mod": "herdshelf" } }
```

In [Herdgrid](../README.md#herdgrid) it's the panel behind the tab bar's **Artifacts** button.
The mod places itself nowhere (`"place": "none"`) and has no keys. The folder must keep the
name `herdshelf`: the icons are read from `mods/herdshelf/`.

## What it runs

`git`, read-only and without taking locks (`rev-parse`, `status`, `symbolic-ref`,
`merge-base`, `diff --name-status`, `ls-files`), and `sh` with `date -r` for each file's time,
on the worktree's own machine. It watches the worktree's folder, writes nothing (opening a
file is a request to the editor) and never reaches the network.

## Limits

- Only what git sees: a file an agent wrote outside the worktree (in `/tmp`, say) isn't on the
  shelf, nor an ignored one outside `.playwright-mcp/`.
- On the branch it merges into, only the working tree counts.
- The newest 300.
- On another machine it reads every 20 s: folder watching works only on this computer.
