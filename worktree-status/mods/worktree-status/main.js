// worktree-status: the focused pane's worktree, its branch and git state as
// chips, for a status row. status.js draws them and git.js holds the helpers.
import { View } from "gpui-kit";
import * as status from "./status.js";

export default class WorktreeStatus extends View {
  init(_props, cx) {
    status.init(this, cx);
  }

  render(cx) {
    return status.render(this, cx);
  }
}
