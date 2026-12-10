// Spaces and agents in one block. Combined (the default): tabs for Spaces, with
// each space's tabs and agents under it, and Agents. With `combined: false` in the settings: the
// two lists one above the other, as two blocks of this mod would draw them.
import { v_flex, h_flex } from "gpui-base";
import { theme, props } from "herdr";
// Herdrail: reads and writes go through source.js, so a demo copy can stand in for them.
import { focused, setAgentOrder, demo, store } from "./source.js";
import { Spaces } from "./spaces.js";
import { Agents } from "./agents.js";
import { TEXT, Badge, Rail } from "./ui.js";
import { HerdRail } from "./rail.js";

const TABS = ["spaces", "agents"];

export class Lists {
  init(props, cx) {
    this.spaces = new Spaces();
    this.spaces.init(props, cx);
    this.agents = new Agents();
    this.agents.init(props, cx);
    this.rail = new HerdRail(this.spaces, this.agents);
    const saved = store.getItem("lists.tab");
    this.tab = TABS.includes(saved) ? saved : "spaces";
  }

  pick(tab, cx) {
    this.tab = tab;
    store.setItem("lists.tab", tab);
    cx.notify();
  }

  render() {
    const t = theme();
    // Herdrail: `demo` draws views/demo.js's made-up world as the list and rail normally do;
    // with `pair` too, the expanded list and the rail side by side, for Herdrail's preview.
    if (demo() && props()?.pair) return this.demo(t);
    const root = this.frame(t).on_size_change((size, cx) => this.spaces.resized(size, cx));
    // Herdrail: folded, the rail of machine cards, space squares and agents (views/rail.js);
    // upstream drew both lists there, as numbers.
    if (this.spaces.collapsed()) return root.child(this.rail.render(t));
    return this.expanded(t, root);
  }

  frame(t) {
    return v_flex().id("herdrail-lists").size_full().min_h(0).bg(t.chrome).text_size(TEXT.body);
  }

  // Herdrail: `demo` with `pair`: the expanded list (268px) and the rail (76px, as on macOS)
  // side by side on the theme's background, for screenshots such as Herdrail's preview.
  demo(t) {
    const panel = (id, width, child) =>
      v_flex()
        .id(id)
        .w(width)
        .h(552)
        .flex_none()
        .rounded(10)
        .overflow_hidden()
        .border_1()
        .border_color(t.border)
        .child(child);
    return h_flex()
      .id("herdrail-demo")
      .size_full()
      .p(24)
      .gap(24)
      .items_start()
      .bg(t.background)
      .child(panel("demo-expanded", 268, this.expanded(t, this.frame(t))))
      .child(panel("demo-rail", 76, this.frame(t).child(this.rail.render(t))));
  }

  // The list as Better Sidebar draws it, expanded.
  expanded(t, root) {
    const collapsed = false;
    this.spaces.under = null;
    this.spaces.beneath = null;
    this.spaces.quiet = null;
    this.spaces.above = null;
    if (!this.spaces.settings.combined)
      return root
        .child(
          v_flex()
            .flex_1()
            .min_h(0)
            .child(this.spaces.header(t, collapsed))
            .child(this.spaces.body(t, collapsed)),
        )
        .child(v_flex().flex_1().min_h(0).child(this.agents.render()));

    const view = this.agents.readView();
    root.child(this.tabBar(t, view));
    if (this.tab !== "spaces") return root.child(this.agents.render({ view, heading: false }));

    // Spaces, each with its tabs and agents beneath in tab order, so rows don't move as
    // their state changes; next-agent keys follow that order.
    const nested = { ...view, sort: { id: "grouped" }, byPriority: false, nested: true };
    const order = [];
    // The agents as they are listed: a kept sub-agent is under its parent, so
    // it is not drawn again under its space.
    const all = view.model;
    const pinned = view.groups.find((g) => g.id === "pinned");
    const pinList = pinned?.members.map((a) => a.address) ?? [];
    order.push(...pinList);
    const pins = new Set(pinList);
    const hasAgentTab = new Set(all.map((a) => a.tab));
    const agentsByTab = new Map();
    const focusedSpaces = new Set();
    for (const a of all) {
      if (a.focused) focusedSpaces.add(a.space);
      if (pins.has(a.address)) continue;
      let list = agentsByTab.get(a.tab);
      if (!list) agentsByTab.set(a.tab, (list = []));
      list.push(a);
    }
    this.spaces.above = () => (pinned ? this.agents.groupRows(pinned, 0, view, t) : []);
    const nest = (lines, row) => h_flex().children(lines.map((l) => Rail(l))).child(row.flex_1().min_w(0));
    // A space's agents hang from its line; a main space's worktrees come after them,
    // so its line carries on, and a worktree's own agents sit one step further in.
    // Every tab shows: a tab with agents as its agents, any other as itself.
    const shownTab = "shownTab" in view ? view.shownTab : focused()?.tab;
    // Herdrail: what hangs beneath a space, without drawing it, so a space can fold and, folded,
    // count the agents it hides (spaces.js, grouped()).
    const beneath = (w) =>
      w.tabs.flatMap((tab) =>
        hasAgentTab.has(tab.id)
          ? (agentsByTab.get(tab.id) ?? []).map((a) => ({ a }))
          : tab.settled ? [] : [{ tab }],
      );
    this.spaces.beneath = beneath;
    this.spaces.under = ({ w, tree, kids }) => {
      const items = beneath(w);
      for (const x of items) if (x.a) order.push(x.a.address);
      const before = tree ? [tree.startsWith("└") ? "" : "│"] : [];
      return items.flatMap((x, i) => {
        const last = i === items.length - 1 && !kids;
        const [row, ...subs] = x.a
          ? this.agents.agentWithSubs(x.a, i, nested, t)
          : [this.agents.tabRow(w, x.tab, x.tab.id === shownTab, t, view)];
        return [nest([...before, last ? "└" : "├"], row), ...subs.map((s) => nest([...before, last ? "" : "│"], s))];
      });
    };
    // One row lit: a space whose focused agent or tab shows beneath it leaves it to that row.
    this.spaces.quiet = (w) =>
      focusedSpaces.has(w.id) || w.tabs.some((tab) => tab.id === shownTab && !hasAgentTab.has(tab.id));
    const frame = this.spaces.createFrame({ sp: view.sp, ps: view.allPanes });
    const body = this.spaces.body(t, false, frame);
    setAgentOrder(order);
    return root.child(body);
  }

  // Tabs side by side from the left, the picked one filled.
  tabBar(t, view) {
    const tab = (id, label, count) =>
      h_flex()
        .id(`lists-tab-${id}`)
        .px(10)
        .h(24)
        .gap(5)
        .justify_center()
        .items_center()
        .rounded(6)
        .cursor_pointer()
        .text_size(TEXT.label)
        .font_medium()
        .text_color(this.tab === id ? t.foreground : t.dim)
        .when(this.tab === id, (el) => el.bg(t.selected))
        .when(this.tab !== id, (el) => el.hover((s) => s.bg(t.hover).text_color(t.foreground)))
        .on_click((_e, cx) => this.pick(id, cx))
        .child(label)
        // The count badge the group headers use.
        .when(count !== null, (el) => el.child(Badge(count)));
    // Herdrail: 4 / 4 / 2 rather than 6 / 6 / 4, to keep the sidebar compact.
    return h_flex()
      .px(8)
      .pt(4)
      .pb(4)
      .mb(2)
      .border_b(1)
      .border_color(t.border)
      .flex_none()
      .gap(6)
      .items_center()
      .child(
        h_flex()
          .flex_1()
          .gap(2)
          .child(tab("spaces", "Spaces", null))
          .child(tab("agents", "Agents", view.count)),
      )
      // Herdrail: search on both tabs; upstream had only the agents' sort menu on Agents.
      .child(
        this.tab === "spaces"
          ? this.spaces.headerButtons()
          : h_flex().gap(2).items_center().child(this.spaces.searchButton()).child(this.agents.sortMenu()),
      );
  }
}
