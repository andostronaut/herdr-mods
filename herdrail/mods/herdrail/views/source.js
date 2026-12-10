// Herdrail: what the lists view and the rail read from Herdr and what they change, in one
// place, so a demo copy (`props.demo`) shows views/demo.js's made-up spaces and agents and
// leaves the person's own alone: no commands, no shared state, no agent order, and this
// mod's local storage (shared by every copy of it) neither read nor written.
import {
  props,
  spaces as liveSpaces,
  panes as livePanes,
  agents as liveAgents,
  terminals as liveTerminals,
  machines as liveMachines,
  focused as liveFocused,
  shared as liveShared,
  setShared as liveSetShared,
  run as liveRun,
  openOverlay as liveOpenOverlay,
  setAgentOrder as liveSetAgentOrder,
} from "herdr";
import { DEMO } from "./demo.js";

export const demo = () => Boolean(props()?.demo);

export const spaces = () => (demo() ? DEMO.spaces : liveSpaces());
export const panes = () => (demo() ? DEMO.panes : livePanes());
export const agents = () => (demo() ? DEMO.agents : liveAgents());
export const terminals = () => (demo() ? [] : liveTerminals());
export const machines = () => (demo() ? DEMO.machines : liveMachines());
export const focused = () => (demo() ? DEMO.focused : liveFocused());
export const shared = (key) => (demo() ? DEMO.shared[key] : liveShared(key));

export const setShared = (...args) => (demo() ? undefined : liveSetShared(...args));
export const run = (...args) => (demo() ? undefined : liveRun(...args));
export const openOverlay = (...args) => (demo() ? undefined : liveOpenOverlay(...args));
export const setAgentOrder = (...args) => (demo() ? undefined : liveSetAgentOrder(...args));

export const store = {
  getItem: (key) => (demo() ? null : localStorage.getItem(key)),
  setItem: (key, value) => (demo() ? undefined : localStorage.setItem(key, value)),
  removeItem: (key) => (demo() ? undefined : localStorage.removeItem(key)),
};
