// Herdrail: the two ends of Herdr's own sidebar footer (sheet-side's), each a part of its own,
// so a layout can put another block between them, such as a usage gauge before Settings:
//
//   machines   the active space's machine ("This computer"), a click opens Herdr's machines popup
//   settings   Settings, with an accent dot while an app update waits
//
// They look as Herdr draws them, the footer's hairline across the top of each. Folded (the
// sidebar under 160px) the picker draws nothing, since the rail has a card per machine, and
// Settings stays.
import { div } from "gpui-kit";
import { h_flex } from "gpui-base";
import { theme, run, updates, spaces, openOverlay, layout } from "herdr";
import { Icon } from "./ui.js";

// Whether the sidebar column is folded to a rail, as Herdr's own sidebar tells.
function folded() {
  let px = null;
  const walk = (n) => {
    if (!n || typeof n !== "object") return false;
    if (n.id === "sidebar") {
      px = n.size?.px ?? null;
      return true;
    }
    return (n.children ?? []).some(walk);
  };
  try {
    walk(layout());
  } catch {
    return false;
  }
  return typeof px === "number" && px < 160;
}

// A footer row. Its buttons are 24px in the 32px row: 4px clear of its line and of the window's
// edge, which the person found too tight at 28 (2026-12-11).
const line = (t) => h_flex().size_full().items_center().bg(t.chrome).border_t(1).border_color(t.border);

export class Machines {
  init() {
    this.width = 0;
  }

  render() {
    const t = theme();
    const machine = spaces().find((s) => s.active)?.machine ?? null;
    const open = () => openOverlay({ mod: "sheet-side", kind: "popup", width: 220, height: 320, props: { menu: "machines" } });
    // Folded, the picker is its icon alone, a 24px button like Settings beside it, the machine in its
    // tooltip (the person missed it, 2026-12-11); nothing in a block too narrow for it (the 44px
    // rail off macOS).
    if (folded())
      return line(t)
        .pl(8)
        .on_size_change((size, cx) => {
          if (size.width === this.width) return;
          this.width = size.width;
          cx.notify();
        })
        .when(this.width === 0 || this.width >= 32, (el) =>
          el.child(
            h_flex()
              .id("herdrail-machines")
              .size(24)
              .flex_none()
              .items_center()
              .justify_center()
              .rounded(6)
              .text_color(t.dim)
              .hover((s) => s.bg(t.hover).text_color(t.foreground))
              .cursor_pointer()
              .tooltip(machine ?? "This computer")
              .on_click(open)
              .child(Icon(machine ? "server" : "monitor", 15)),
          ),
        );
    return line(t)
      .px(8)
      .child(
        h_flex()
          .id("herdrail-machines")
          .h(24)
          .min_w(0)
          .px(8)
          .gap(9)
          .items_center()
          .rounded(6)
          .text_size(12.5)
          .text_color(t.muted)
          .hover((s) => s.bg(t.hover).text_color(t.foreground))
          .cursor_pointer()
          .on_click(open)
          .child(Icon(machine ? "server" : "monitor", 15))
          .child(div().min_w(0).truncate().child(machine ?? "This computer"))
          .child(Icon("chevron-down", 13)),
      );
  }
}

export class Settings {
  init() {}

  render() {
    const t = theme();
    const { app, mode } = updates();
    const waiting = Boolean(app?.ready || (app?.available && !(mode === "auto" && app?.downloading)));
    return line(t)
      .justify_end()
      .pr(8)
      .child(
        h_flex()
          .id("herdrail-settings")
          .relative()
          .size(24)
          .flex_none()
          .items_center()
          .justify_center()
          .rounded(6)
          .text_color(t.dim)
          .hover((s) => s.bg(t.hover).text_color(t.foreground))
          .cursor_pointer()
          .tooltip("Settings")
          .on_click(() => run("app.settings"))
          .child(Icon("settings", 15))
          .when(waiting, (el) => el.child(div().absolute().top(3).right(3).size(5).rounded_full().bg(t.accent))),
      );
  }
}
