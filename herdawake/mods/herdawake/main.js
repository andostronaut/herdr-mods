// Herdawake: keeps the computer awake while an agent works. Its control sits at the end of the
// status bar: a coffee cup, On or Off, and a dot that's lit while it holds the computer awake. It
// starts Off; a click on it, or the palette's "Keep the computer awake while agents work"
// (herdawake.toggle), switches it, and the choice is kept (shared `herdawake`).
//
// The engine copy (props { engine: true }, a 0px block that is never hidden, so focus mode, which
// hides the status bar, doesn't stop it) does the holding. While Herdawake is On and an agent is
// working, it starts a two-minute hold, and a new one every minute: the computer stays awake
// through the work and up to two minutes after it, and a Herdr that quit or hung can't keep it
// awake for long. Off ends every hold at once. On macOS a hold is `caffeinate -i -s` (no idle
// sleep, and no system sleep while on power); nothing a program asks for stops a MacBook sleeping
// when its lid closes with no display attached. On Linux it is `systemd-inhibit`.
import { View, div, svg } from "gpui-kit";
import { h_flex } from "gpui-base";
import { agents, terminals, exec, theme, props, shared, setShared, window, nextCommand, checking } from "herdr";

const MOD = "herdawake";
const ICON = `mods/${MOD}/coffee.svg`;
// Shared, so every window's control and engine agree: the choice, { on }, kept across restarts,
// and when the latest hold ends (ms), for the dot.
const CHOICE = MOD;
const HELD = `${MOD}.held`;
const TICK = 2000;
const HOLD_S = 120;
const RENEW = 60 * 1000;
// A hold's program and arguments. Its last word marks it, and ending the holds matches this
// whole command line, anchored, so it can't end another program that only mentions the word.
const MARK = "herdawake-hold";
const HOLDS = {
  macos: ["/usr/bin/caffeinate", "-i", "-s", "/bin/sh", "-c", `sleep ${HOLD_S}`, MARK],
  linux: ["systemd-inhibit", "--what=idle:sleep", "--who=Herdr", "--why=An agent is working", "/bin/sh", "-c", `sleep ${HOLD_S}`, MARK],
};
const quote = (s) => `'${s.replace(/'/g, "'\\''")}'`;
const holdCommand = (argv) => argv.map(quote).join(" ");
const holdPattern = (argv) => `^${argv.join(" ").replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`;

const isOn = () => Boolean(shared(CHOICE)?.on);
const heldUntil = () => Number(shared(HELD) ?? 0) || 0;
const toggle = () => setShared(CHOICE, { on: !isOn() });

// Agents working now, without sub-agents (their parent is working too).
function working() {
  const subs = new Set(terminals().filter((t) => t?.parent).map((t) => t.address));
  return agents().filter((a) => a.status === "working" && !subs.has(a.address)).length;
}

export default class Herdawake extends View {
  init(_props, cx) {
    this.engine = Boolean(props()?.engine);
    this.platform = window()?.platform;
    this.busy = false;
    this.warned = false;
    this.seen = "";
    if (checking()) return;
    if (this.engine) {
      cx.timer.every(TICK, (cx) => cx.spawn(async () => this.tick()));
      // herdawake.toggle, from the palette or a key: only the engine hears it, so it switches once.
      cx.spawn(async () => {
        for (;;) if ((await nextCommand()) === "toggle") toggle();
      });
    } else {
      // The control redraws when what it shows changes: an agent starts or stops, a hold ends.
      cx.timer.every(TICK, (cx) => {
        const key = this.state().key;
        if (key === this.seen) return;
        this.seen = key;
        cx.notify();
      });
    }
  }

  state() {
    const on = isOn();
    const held = heldUntil() > Date.now();
    const n = working();
    return { on, held, n, key: `${on}|${held}|${n}` };
  }

  // ── The engine ─────────────────────────────────────────────────────────────

  // A new hold once the latest one (from any window) is a minute old, while it's On and an agent
  // works; every hold ended when it's Off.
  async tick() {
    if (this.busy || !HOLDS[this.platform]) return;
    this.busy = true;
    try {
      const until = heldUntil(), now = Date.now();
      if (!isOn()) {
        if (until > now) await this.release();
        return;
      }
      if (working() > 0 && until - now <= HOLD_S * 1000 - RENEW) await this.hold();
    } finally {
      this.busy = false;
    }
  }

  // The hold runs in the background, so exec returns at once and the hold outlives its limit.
  async hold() {
    const r = await exec("sh", ["-c", `${holdCommand(HOLDS[this.platform])} >/dev/null 2>&1 &`]).catch((error) => ({ code: -1, stderr: String(error) }));
    if (r?.code === 0) return void setShared(HELD, Date.now() + HOLD_S * 1000);
    if (this.warned) return;
    this.warned = true;
    console.warn(`herdawake: couldn't keep the computer awake: ${r?.stderr || `exit ${r?.code}`}`);
  }

  async release() {
    await exec("pkill", ["-f", holdPattern(HOLDS[this.platform])]).catch(() => null);
    setShared(HELD, 0);
  }

  // Herdr closing, or this copy going: Herdawake's holds end with it.
  async close() {
    if (this.engine && heldUntil() > Date.now()) await this.release();
  }

  // ── The control ────────────────────────────────────────────────────────────

  render() {
    if (this.engine) return div();
    const t = theme();
    const { on, held, n } = this.state();
    const can = Boolean(HOLDS[this.platform]);
    const lit = can && on && held;
    const agentsWord = `${n} agent${n === 1 ? "" : "s"}`;
    const tip = !can
      ? "Herdawake keeps the computer awake on macOS and Linux"
      : !on
        ? "Herdawake is off: the computer sleeps as usual. Click to keep it awake while an agent works"
        : (lit
            ? n
              ? `Keeping the computer awake: ${agentsWord} working.`
              : "Keeping the computer awake a little longer: the agents just finished."
            : "On: keeps the computer awake while an agent works. None is working now.") +
          (this.platform === "macos" ? " A MacBook still sleeps when its lid closes with no display attached." : "") +
          " Click to turn it off";
    return h_flex()
      .size_full()
      .items_center()
      .justify_end()
      .pr(8)
      .child(
        h_flex()
          .id("herdawake")
          .h(20)
          .px(7)
          .gap(5)
          .flex_none()
          .items_center()
          .rounded(5)
          .text_size(11.5)
          .text_color(t.muted)
          .when(can, (el) => el.cursor_pointer().hover((s) => s.bg(t.hover)).on_click(() => toggle()))
          .tooltip(tip)
          .child(svg(ICON).size(12).flex_none().text_color(on ? t.muted : t.dim))
          .child(div().child(on ? "On" : "Off"))
          .child(div().size(6).flex_none().rounded_full().bg(lit ? (t.ansi2 ?? t.done ?? t.accent) : t.dim)),
      );
  }
}
