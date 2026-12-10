// Herdrail: munza's Better Sidebar (Apache 2.0, NOTICE-better-sidebar.txt) with a rail of
// its own. Spaces, agents, both in one block (lists), a footer and a right panel toggle; a
// layout puts one copy per block, and `view` in its props picks which part. Under 160px the
// lists view draws the rail (views/rail.js): a card per machine, each space a lettered
// square with its PR, needs-you count and work in progress, and its agents beneath.
import { View } from "gpui-kit";
import { props } from "herdr";
import { Spaces } from "./views/spaces.js";
import { Agents } from "./views/agents.js";
import { Lists } from "./views/lists.js";
import { Footer } from "./views/footer.js";
import { PanelToggle } from "./views/panel-toggle.js";
// Herdrail: the machine picker and Settings of Herdr's footer, as parts of their own (views/bar.js).
import { Machines, Settings } from "./views/bar.js";

const PARTS = { lists: Lists, agents: Agents, footer: Footer, "panel-toggle": PanelToggle, machines: Machines, settings: Settings };

export default class Herdrail extends View {
  init(given, cx) {
    const Part = PARTS[props()?.view] ?? Spaces;
    this.part = new Part();
    this.part.init(given, cx);
  }

  render(cx) {
    return this.part.render(cx);
  }
}
