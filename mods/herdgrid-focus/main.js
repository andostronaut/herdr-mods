// herdgrid-focus: one key (cmd-. in keys.json) or the palette's Focus mode hides Herdgrid's
// sidebar, status row and right panel, so the tab bar and the tab's panes are left, and shows the
// 8px margin on the left so the sheet sits evenly in the window. The same key puts back what it
// changed, and only that: a node already hidden stays hidden.
//
// The tab bar stays: on macOS the window's buttons sit in its corner and the window is dragged
// by it (better-tabs leaves the buttons room once the sidebar is gone). Without it they would
// sit over the pane, with nothing left to drag; `hide` can still name `tabs`.
//
// It draws nothing. Herdgrid runs it in a 0px block, never hidden, since a key command reaches
// shown copies only. Props name other nodes for another layout: { hide: [ids], show: [ids] }.
import { View, div } from "gpui-kit";
import { layout, run, shared, setShared, nextCommand, checking, props } from "herdr";

// What it changed, kept in shared state so a restart or a reload can still undo it.
const KEY = "herdgrid-focus";
const HIDE = ["sidebar", "status-row", "panel"];
const SHOW = ["sheet-left-margin"];

// The layout's nodes by id, with their current shown or hidden state.
function nodes() {
  const out = new Map();
  const walk = (n) => {
    if (!n || typeof n !== "object") return;
    if (n.id) out.set(n.id, n);
    for (const c of n.children ?? []) walk(c);
  };
  try { walk(layout()); } catch { /* no layout yet */ }
  return out;
}

export default class HerdgridFocus extends View {
  init(_props, cx) {
    if (checking()) return;
    cx.spawn(async () => {
      for (;;) if ((await nextCommand()) === "toggle") this.toggle();
    });
  }

  toggle() {
    const was = shared(KEY);
    if (was?.hid?.length || was?.showed?.length) {
      for (const id of was.hid ?? []) run("layout.show", { id });
      for (const id of was.showed ?? []) run("layout.hide", { id });
      setShared(KEY, null);
      return;
    }
    const all = nodes(), p = props() ?? {};
    const hid = (p.hide ?? HIDE).filter((id) => all.has(id) && !all.get(id).hidden);
    const showed = (p.show ?? SHOW).filter((id) => all.has(id) && all.get(id).hidden);
    if (!hid.length && !showed.length) return;
    for (const id of hid) run("layout.hide", { id });
    for (const id of showed) run("layout.show", { id });
    setShared(KEY, { hid, showed, at: Date.now() });
  }

  render() {
    return div();
  }
}
