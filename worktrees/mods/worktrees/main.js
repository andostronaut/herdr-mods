// worktrees: git worktrees in Herdr. Each part is its own module:
//   dialog.js  New worktree, named Random, Prefixed or Manual (the overlay
//              `mod.open worktrees` shows)
//   status.js  the focused worktree, its branch and git state as chips, for a
//              status row (props { part: "status" })
// git.js holds the helpers they share.
import { View } from "gpui-kit";
import { props } from "herdr";
import * as dialog from "./dialog.js";
import * as status from "./status.js";

const PARTS = { status };

export default class Worktrees extends View {
  init(_props, cx) {
    this.part = PARTS[props()?.part] ?? dialog;
    this.part.init(this, cx);
  }

  render(cx) {
    return this.part.render(this, cx);
  }
}
