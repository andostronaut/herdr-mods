// Herdrail's demo (`props.demo`): made-up spaces, agents, git facts and pull requests, for
// screenshots such as the preview. A demo copy reads only these, runs no programs and
// changes nothing of the person's: views/source.js routes every read and write.
//   acme-web, with three worktrees: pollock (shown; an agent working, 2 ahead, a PR ready to
//   merge), stingray (an agent that needs you, a draft PR), marlin (an idle agent, a merged
//   PR); api-gateway (a finished agent, a PR whose checks failed); design-docs (a shell);
//   and on another machine, devbox, ml-eval (an agent working, an open PR).

const CLAUDE = { key: "claude", name: "Claude Code", icon: "icons/claude.svg", tint: false, agent: true };
const CODEX = { key: "codex", name: "Codex", icon: "icons/codex.svg", tint: false, agent: true };
const SHELL = { key: "zsh", name: "zsh", icon: "icons/shell.svg", tint: true };

const SHOWN = "pollock";
const ROWS = [
  { id: "web", name: "acme-web", folder: "/work/acme-web", branch: "main", color: "ansi6", program: SHELL },
  {
    id: "pollock", name: "pollock", folder: "/work/worktrees/acme-web/pollock", branch: "you/checkout-flow",
    color: "ansi4", worktreeOf: "web", ahead: 2, program: CLAUDE, status: "working",
    title: "Checkout redesign", minutes: 3,
    pr: { number: 42, title: "Checkout redesign", mergeStateStatus: "CLEAN", reviewDecision: "APPROVED" },
  },
  {
    id: "stingray", name: "stingray", folder: "/work/worktrees/acme-web/stingray",
    branch: "you/fix-login-redirect", color: "ansi1", worktreeOf: "web", program: CLAUDE,
    status: "blocked", title: "Fix login redirect", minutes: 1,
    pr: { number: 57, title: "Fix login redirect", isDraft: true },
  },
  {
    id: "marlin", name: "marlin", folder: "/work/worktrees/acme-web/marlin", branch: "feat/search-filters",
    color: "ansi5", worktreeOf: "web", program: CODEX, status: "idle", title: "Search filters",
    minutes: 42, pr: { number: 38, title: "Search filters", state: "MERGED" },
  },
  {
    id: "api", name: "api-gateway", folder: "/work/api-gateway", branch: "you/rate-limits", color: "ansi3",
    program: CODEX, status: "done", title: "Rate limit headers", minutes: 8,
    pr: { number: 61, title: "Rate limit headers", statusCheckRollup: [{ conclusion: "FAILURE" }] },
  },
  { id: "docs", name: "design-docs", folder: "/work/design-docs", branch: "main", color: "ansi2", program: SHELL },
  {
    id: "ml", name: "ml-eval", folder: "/home/you/ml-eval", machine: "devbox", branch: "you/eval-sweep",
    color: "ansi4", program: CLAUDE, status: "working", title: "Eval sweep", minutes: 12,
    pr: { number: 7, title: "Eval sweep" },
  },
];

const spaceId = (r) => `demo-${r.id}`;
const tabId = (r) => `demo-${r.id}-tab`;
// Folded from the start, so the pictures show a folded space: its chevron and the count of the
// agents it hides, in the done color (spaces.js, foldButton()).
export const DEMO_FOLDED = [spaceId({ id: "api" })];
const paneId = (r) => `demo-${r.id}-pane`;
const address = (r, i) => (r.machine ? `${r.machine}/t${i + 1}` : `t9${i + 1}`);
const mainOf = (r) => (r.worktreeOf ? ROWS.find((x) => x.id === r.worktreeOf) : r);
const repoName = (r) => mainOf(r).folder.split("/").pop();
const placeKey = (r) => JSON.stringify([r.machine ?? null, r.folder]);

export const DEMO = {
  spaces: ROWS.map((r) => ({
    id: spaceId(r),
    name: r.name,
    folder: r.folder,
    machine: r.machine ?? null,
    active: r.id === SHOWN,
    status: r.status ?? "idle",
    // An agent's tab carries its title, as better-tabs names tabs after their agents.
    tabs: [{ id: tabId(r), name: r.title ?? r.name, named: Boolean(r.title), status: r.status ?? "idle", settled: false, changed_at: 0, working_since: 0 }],
  })),
  panes: ROWS.map((r, i) => ({
    pane: paneId(r),
    tab: tabId(r),
    terminal: address(r, i),
    cwd: r.folder,
    branch: r.branch,
    program: r.program,
    title: r.title ? `✳ ${r.title}` : "zsh",
    status: r.status,
    focused: r.id === SHOWN,
  })),
  agents: ROWS.flatMap((r, i) =>
    r.status
      ? [{
          address: address(r, i),
          pane: paneId(r),
          tab: tabId(r),
          space: spaceId(r),
          space_name: r.name,
          tab_name: r.title,
          status: r.status,
          program: r.program,
          title: r.title,
          focused: r.id === SHOWN,
          pinned: false,
          seq: i,
        }]
      : [],
  ),
  focused: (() => {
    const i = ROWS.findIndex((r) => r.id === SHOWN);
    return { tab: tabId(ROWS[i]), agent: address(ROWS[i], i), pane: paneId(ROWS[i]) };
  })(),
  machines: [{ name: "devbox", layout: "ready" }],
  shared: {
    "space.colors": Object.fromEntries(ROWS.map((r) => [spaceId(r), r.color])),
    "spaces.sort": "manual",
    "agents.sort": "priority",
  },
};

// The spaces view's own facts, which it otherwise reads from git, gh and hc.
export function seedSpaces(view) {
  const now = Date.now();
  view.machines = [{ name: "devbox", state: "connected" }];
  view.folded = new Set();
  view.reconnecting = {};
  view.changed = {};
  for (const r of ROWS) {
    const key = placeKey(r);
    view.git[key] = {
      name: repoName(r),
      branch: r.branch,
      ahead: r.ahead ?? 0,
      behind: 0,
      repo: JSON.stringify([r.machine ?? null, `${mainOf(r).folder}/.git`]),
      linked: Boolean(r.worktreeOf),
    };
    const repository = `acme/${repoName(r)}`;
    const prs = r.pr
      ? [{
          id: `demo-pr-${r.pr.number}`,
          number: r.pr.number,
          title: r.pr.title,
          url: `https://github.com/${repository}/pull/${r.pr.number}`,
          state: r.pr.state ?? "OPEN",
          isDraft: r.pr.isDraft ?? false,
          headRefName: r.branch,
          headRepository: { nameWithOwner: repository },
          updatedAt: new Date(now - (r.minutes ?? 0) * 60000).toISOString(),
          statusCheckRollup: r.pr.statusCheckRollup ?? [],
          reviewDecision: r.pr.reviewDecision ?? "",
          mergeStateStatus: r.pr.mergeStateStatus ?? "UNKNOWN",
          repository,
        }]
      : [];
    view.prObserver.entries.set(key, { prs, branch: r.branch, updated: now });
  }
}

// When each demo agent's state changed, for the times its row shows.
export function agentTimes(now) {
  return Object.fromEntries(
    ROWS.flatMap((r, i) =>
      r.status ? [[address(r, i), { s: r.status === "done" ? "idle" : r.status, at: now - r.minutes * 60000 }]] : [],
    ),
  );
}
