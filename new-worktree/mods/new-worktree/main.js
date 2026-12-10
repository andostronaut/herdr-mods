// new-worktree: the New worktree dialog, named Random, Prefixed, Manual or
// Branch (the overlay `mod.open new-worktree` shows). dialog.js draws it and
// git.js holds its git and folder helpers.
import { View } from "gpui-kit";
import * as dialog from "./dialog.js";

export default class NewWorktree extends View {
  init(_props, cx) {
    dialog.init(this, cx);
  }

  render(cx) {
    return dialog.render(this, cx);
  }
}
