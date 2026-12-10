# Third-party notices

Parts of this repository include or adapt open-source work. Their licenses apply to those
parts, and the original notices are kept here as the licenses require.

| Part | Based on | License | Copyright |
|---|---|---|---|
| `new-worktree/mods/new-worktree/git.js` (`place`, `root`, `tilde`, `slug`, `git`, `repoOf`) and `dialog.js` (the way it makes a checkout and opens a space on it) | the `worktree` mod shipped with the Herdr app | Apache-2.0 (`LICENSE-herdr.txt` beside them) | the Herdr authors |
| `worktree-status/mods/worktree-status/git.js` (`tilde`) | the `worktree` mod shipped with the Herdr app | Apache-2.0 (`LICENSE-herdr.txt` beside it) | the Herdr authors |
| `worktree-status/mods/worktree-status/status.js` (the chips, `where`, `parseStatus`, `reveal`) | [session-bar](https://github.com/cybertron288/herdr-mods/tree/main/session-bar) at `2ac65c0` | MIT | (c) 2026 cybertron288 |
| `new-worktree/mods/new-worktree/*.svg` (`git-branch`, `cloud`) and `worktree-status/mods/worktree-status/*.svg` (`folder`, `git-branch`, `arrow-up`, `arrow-down`, `pencil`, `plus`, `archive`, and `triangle-exclamation-point` as `triangle-alert`) | [Lucide](https://lucide.dev) icons at `c7977ad` | ISC, with some icons from Feather under MIT (`LICENSE-lucide.txt` beside them) | (c) 2026 Lucide Icons and Contributors; (c) 2013-present Cole Bemis |
## Apache-2.0 (Herdr's shipped mods)

Licensed under the Apache License, Version 2.0; the full text is `LICENSE-herdr.txt`,
copied from the Herdr app into each mod that uses it
([new-worktree](new-worktree/mods/new-worktree/LICENSE-herdr.txt),
[worktree-status](worktree-status/mods/worktree-status/LICENSE-herdr.txt)), and
<https://www.apache.org/licenses/LICENSE-2.0>. new-worktree's files listed above were
modified: they offer four ways to make the worktree (a random sea creature, a name behind a
branch prefix, the branch as typed, or an existing local or remote branch), find the prefix,
and draw their own dialog. worktree-status's `git.js` keeps only `tilde`.

## MIT license text (session-bar)

Copyright (c) 2026 cybertron288

Permission is hereby granted, free of charge, to any person obtaining a copy of this
software and associated documentation files (the "Software"), to deal in the Software
without restriction, including without limitation the rights to use, copy, modify, merge,
publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons
to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or
substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED,
INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR
PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE
FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
DEALINGS IN THE SOFTWARE.
