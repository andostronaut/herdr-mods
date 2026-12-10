// Herdrail's rail: the lists view folded under 160px. Written for Herdrail after the rails of
// falcon-sidebar (a card per machine) and over9k-sidebar (each space a lettered square in its
// color, each agent its icon and state, named on hover), with Better Sidebar's pull request
// and attention marks. It draws from the lists view's own models: nothing is fetched or run
// for it.
//   On top, search (the picker ⌘P opens) and + to make a space; » at the bottom unfolds the
//   sidebar.
//   Pinned agents first, in a card with a pin.
//   A card per machine, This computer first, then the others A to Z: the machine's icon (with
//   a connection dot for another machine; click folds the card to a count), then its spaces in
//   the list's order, a worktree's square smaller under its main space's.
//   A space: its color and first letter, lit when shown. Top right, how many of its agents
//   need you, else a dot when one is done; bottom right, a spinner while one works; bottom
//   left, its pull request's icon in the PR's color. Hover names it, with its branch and PR.
//   Click shows it, Cmd-click (Ctrl elsewhere) opens its PR, right-click opens the space menu.
//   Under it, its agents: the program's icon, a spinner while working, a dot when blocked or
//   done, dimmed when idle. Click focuses it; hover names it.
import { div } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
// Herdrail: reads and writes go through source.js, so a demo copy can stand in for them.
import { run, shared, setAgentOrder, store } from "./source.js";
import { AVATAR_COLORS } from "./spaces.js";
import { icon, toggleSidebar } from "./agents.js";
import { prAppearance } from "../git/pr-status.js";
import { TEXT, Icon } from "./ui.js";

const SAYS = { working: "working", blocked: "needs you", done: "done", idle: "idle" };
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

export class HerdRail {
  constructor(spaces, agents) {
    this.spaces = spaces;
    this.agents = agents;
  }

  render(t) {
    const view = this.agents.readView();
    const frame = this.spaces.createFrame({ sp: view.sp, ps: view.allPanes });
    return this.spaces.withFrame(() => this.draw(t, view), frame);
  }

  draw(t, view) {
    const pinned = view.groups.find((g) => g.id === "pinned")?.members ?? [];
    const pins = new Set(pinned.map((a) => a.address));
    const bySpace = new Map();
    for (const a of view.model) {
      if (pins.has(a.address)) continue;
      if (!bySpace.has(a.space)) bySpace.set(a.space, []);
      bySpace.get(a.space).push(a);
    }
    const rows = this.spaces.ordered();
    // Next-agent keys go in the order the rail draws them.
    const order = pinned.map((a) => a.address);
    const cards = [];
    if (pinned.length)
      cards.push(this.card(t, "pinned", this.pinHead(t), pinned.map((a) => this.agent(a, view, t))));
    for (const m of this.machineNames(rows)) {
      const mine = rows.filter((r) => (r.w.machine ?? null) === m);
      const folded = this.spaces.folded.has(m);
      const items = [];
      if (!folded) {
        for (const r of mine) {
          const list = bySpace.get(r.w.id) ?? [];
          items.push(this.space(r, list, t));
          for (const a of list) {
            order.push(a.address);
            items.push(this.agent(a, view, t));
          }
        }
        if (!mine.length) items.push(this.empty(m, t));
      }
      const head = this.machineHead(m, mine, bySpace, folded, t);
      cards.push(this.card(t, m ?? "local", head, items, this.connected(m)));
    }
    setAgentOrder(order);
    return v_flex()
      .id("herdrail")
      .size_full()
      .min_h(0)
      .bg(t.chrome)
      .child(
        v_flex()
          .pt(3)
          .pb(3)
          .gap(2)
          .flex_none()
          .items_center()
          .child(this.spaces.searchButton())
          .child(this.spaces.newSpaceButton()),
      )
      .child(
        v_flex()
          .id("herdrail-list")
          .flex_1()
          .min_h(0)
          .pb(8)
          .gap(6)
          .items_center()
          .overflow_y_scrollbar()
          .children(cards),
      )
      .child(
        h_flex()
          .h(28)
          .flex_none()
          .justify_center()
          .items_center()
          .child(
            div()
              .id("herdrail-unfold")
              .text_size(TEXT.body)
              .text_color(t.dim)
              .cursor_pointer()
              .hover((s) => s.text_color(t.foreground))
              .tooltip("Open the sidebar")
              .on_click(() => toggleSidebar())
              .child("»"),
          ),
      );
  }

  // This computer, then every other machine Better Sidebar knows of, A to Z.
  machineNames(rows) {
    const remote = [
      ...new Set([
        ...rows.map((r) => r.w.machine).filter(Boolean),
        ...this.spaces.machines.map((m) => m.name),
        ...Object.keys(this.spaces.reconnecting ?? {}),
      ]),
    ].sort();
    return [null, ...remote];
  }

  connected(m) {
    return !m || this.spaces.machines.find((k) => k.name === m)?.state === "connected";
  }

  card(t, key, head, items, live = true) {
    return v_flex()
      .id(`rail-card-${key}`)
      .w(36)
      .flex_none()
      .py(5)
      .gap(2)
      .items_center()
      .rounded(10)
      .border_1()
      .border_color(t.border)
      .when(!live, (el) => el.opacity(0.55))
      .child(head)
      .children(items);
  }

  pinHead(t) {
    return h_flex()
      .id("rail-pinned")
      .h(18)
      .items_center()
      .justify_center()
      .text_color(t.dim)
      .tooltip("Pinned agents")
      .child(Icon("pin", 11));
  }

  // The machine's icon; folded, how many spaces it has and how many agents need you there.
  machineHead(m, mine, bySpace, folded, t) {
    const machine = this.spaces.machines.find((k) => k.name === m);
    const live = this.connected(m);
    const need = mine.reduce(
      (n, r) => n + (bySpace.get(r.w.id) ?? []).filter((a) => a.status === "blocked").length,
      0,
    );
    const tip = [
      m ?? "This computer",
      m ? (live ? "connected" : (machine?.state ?? "asleep").replace(/_/g, " ")) : null,
      plural(mine.length, "space", "spaces"),
      need ? `${need} need${need === 1 ? "s" : ""} you` : null,
      folded ? "click to unfold" : "click to fold",
    ]
      .filter(Boolean)
      .join(" · ");
    return v_flex()
      .id(`rail-machine-${m ?? "local"}`)
      .relative()
      .w(28)
      .py(3)
      .flex_none()
      .items_center()
      .gap(2)
      .rounded(6)
      .cursor_pointer()
      .text_color(t.dim)
      .hover((s) => s.bg(t.hover).text_color(t.foreground))
      .tooltip(tip)
      .on_click((_e, cx) => {
        // The expanded list's fold, kept where it keeps it.
        if (!this.spaces.folded.delete(m)) this.spaces.folded.add(m);
        store.setItem("machines.folded", JSON.stringify([...this.spaces.folded]));
        cx.notify();
      })
      .child(Icon(m ? "server" : "monitor", 13))
      .when(Boolean(m), (el) =>
        el.child(div().absolute().top(2).right(5).size(5).rounded(3).bg(live ? t.ansi2 : t.dim)),
      )
      .when(folded, (el) =>
        el.child(
          h_flex()
            .gap(3)
            .items_center()
            .text_size(TEXT.badge)
            .child(div().text_color(t.dim).child(String(mine.length)))
            .when(need > 0, (row) => row.child(div().font_bold().text_color(t.blocked).child(String(need)))),
        ),
      );
  }

  // A machine without spaces: … while they load, else + to make one there.
  empty(m, t) {
    const loading = this.spaces.machineLoading(m);
    return div()
      .id(`rail-empty-${m ?? "local"}`)
      .h(22)
      .w(28)
      .flex()
      .items_center()
      .justify_center()
      .rounded(6)
      .text_size(TEXT.body)
      .text_color(t.dim)
      .when(!loading, (el) =>
        el
          .cursor_pointer()
          .tooltip(`New space ${m ? `on ${m}` : "on this computer"}`)
          .hover((s) => s.bg(t.hover).text_color(t.foreground))
          .on_click(() => run("space.new", { machine: m ?? "" })),
      )
      .child(loading ? "…" : "+");
  }

  space({ w, tree }, list, t) {
    const small = Boolean(tree);
    const colors = this.spaces.renderFrame?.colors ?? shared("space.colors") ?? {};
    const color = colors[w.id] ?? "ansi6";
    const fill = color.startsWith("#") ? color : (AVATAR_COLORS[color] ?? t[color]);
    const need = list.filter((a) => a.status === "blocked").length;
    const working = list.some((a) => a.status === "working");
    const done = !need && list.some((a) => a.status === "done");
    const pr = this.spaces.checkoutPRs(w)[0] ?? null;
    const look = pr ? prAppearance(pr, t) : null;
    const branch = this.spaces.renderFrame?.branchBySpace.get(w.id);
    // One thing lit: a space whose focused agent shows beneath it leaves it to that agent.
    const lit = w.active && !list.some((a) => a.focused);
    const tip = [
      small ? `${w.name} (worktree)` : w.name,
      branch && branch !== w.name ? branch : null,
      pr ? `#${pr.number} ${look.label}${pr.title ? `: ${pr.title}` : ""}` : null,
      need ? `${need} need${need === 1 ? "s" : ""} you` : working ? "working" : done ? "done" : null,
    ]
      .filter(Boolean)
      .join("\n");
    return div()
      .id(`rail-space-${w.id}`)
      .relative()
      .size(30)
      .flex_none()
      .flex()
      .items_center()
      .justify_center()
      .rounded(8)
      .cursor_pointer()
      .when(lit, (el) => el.bg(t.selected))
      .when(!lit, (el) => el.hover((s) => s.bg(t.hover)))
      .tooltip(tip)
      .on_mouse_down("right", () => this.spaces.menu(w))
      .on_click((event, cx) => {
        if (pr && this.spaces.isPRLinkClick(event)) cx.open_url(pr.url);
        else run("space.select", { id: w.id });
      })
      .child(
        h_flex()
          .size(small ? 18 : 22)
          .rounded(small ? 5 : 6)
          .bg(fill)
          .items_center()
          .justify_center()
          .text_size(small ? 9.5 : TEXT.avatar)
          .font_bold()
          .text_color("#ffffff")
          .child([...w.name][0]?.toUpperCase() ?? "?"),
      )
      .when(need > 0, (el) => el.child(this.count(need, t)))
      .when(done, (el) => el.child(div().absolute().top(1).right(1).size(7).rounded(4).bg(t.done)))
      .when(working, (el) =>
        el.child(this.corner(t, "right").child(Icon("spinner", 9).text_color(t.working).spin(900))),
      )
      .when(Boolean(look), (el) =>
        el.child(this.corner(t, "left").text_color(look.color).child(Icon(look.icon, 9))),
      );
  }

  // How many agents need you, in red over the square's top right corner.
  count(n, t) {
    return div()
      .absolute()
      .top(0)
      .right(0)
      .min_w(13)
      .h(13)
      .px(3)
      .rounded(7)
      .bg(t.blocked)
      .flex()
      .items_center()
      .justify_center()
      .text_size(8.5)
      .font_bold()
      .text_color("#ffffff")
      .child(n > 9 ? "9+" : String(n));
  }

  // A 12px disc on the chrome over a bottom corner, for a mark that has to read on any color.
  corner(t, side) {
    const disc = div().absolute().bottom(0).size(12).rounded(6).bg(t.chrome).flex().items_center().justify_center();
    return side === "left" ? disc.left(0) : disc.right(0);
  }

  agent(a, view, t) {
    const label = view.label(a) || a.program?.name || "Agent";
    // An agent on another machine (`vps/t7`) says which.
    const where = a.address.includes("/") ? ` · on ${a.address.split("/")[0]}` : "";
    return div()
      .id(`rail-ag-${a.address}`)
      .relative()
      .size(26)
      .flex_none()
      .flex()
      .items_center()
      .justify_center()
      .rounded(7)
      .cursor_pointer()
      .when(a.focused, (el) => el.bg(t.selected))
      .when(!a.focused, (el) => el.hover((s) => s.bg(t.hover)))
      .tooltip(`${label} · ${SAYS[a.status] ?? "idle"}${where}`)
      .on_click(() => run("pane.focus", { pane: a.pane }))
      .child(
        div()
          .when(a.status === "idle" || !a.status, (el) => el.opacity(0.55))
          .child(icon(a.program, 14, t.foreground) ?? Icon("layers", 12).text_color(t.dim)),
      )
      .when(a.status === "working", (el) =>
        el.child(this.corner(t, "right").child(Icon("spinner", 8).text_color(t.working).spin(900))),
      )
      .when(a.status === "blocked" || a.status === "done", (el) =>
        el.child(div().absolute().bottom(2).right(2).size(7).rounded(4).bg(t[a.status])),
      );
  }
}
